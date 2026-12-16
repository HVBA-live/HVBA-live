using System.Globalization;
using System.Text;
using CsvHelper;
using CsvHelper.Configuration;
using HVBA.Backend.Data;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services;

public record CsvImportResult(int TotalProcessed, int Created, int Updated, List<string> Errors);

public class CsvImportService
{
    private readonly CaseDataStore _store;

    public CsvImportService(CaseDataStore store)
    {
        _store = store;
    }

    public async Task<CsvImportResult> ImportCsvAsync(
        Stream csvStream,
        string? defaultRegistry = null,
        bool replaceExisting = false,
        CancellationToken ct = default)
    {
        var errors = new List<string>();
        var importedCases = new List<CaseDto>();

        using var memoryStream = new MemoryStream();
        await csvStream.CopyToAsync(memoryStream, ct);
        var bytes = memoryStream.ToArray();

        if (bytes.Length == 0)
        {
            errors.Add("Het CSV-bestand is leeg.");
            return new CsvImportResult(0, 0, 0, errors);
        }

        string content = DecodeCsvBytes(bytes);
        var firstLine = content.Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();

        if (string.IsNullOrWhiteSpace(firstLine))
        {
            errors.Add("Het CSV-bestand bevat geen geldige regels.");
            return new CsvImportResult(0, 0, 0, errors);
        }

        string delimiter = firstLine.Contains(';') ? ";" : ",";
        bool hasHeader = IsHeaderRow(firstLine, delimiter);

        var config = new CsvConfiguration(new CultureInfo("nl-BE"))
        {
            Delimiter = delimiter,
            HasHeaderRecord = hasHeader,
            MissingFieldFound = null,
            HeaderValidated = null,
            BadDataFound = null,
            TrimOptions = TrimOptions.Trim
        };

        using var reader = new StringReader(content);
        using var csv = new CsvReader(reader, config);

        int rowIndex = 0;
        if (hasHeader)
        {
            if (!await csv.ReadAsync())
            {
                errors.Add("De CSV-header kon niet worden gelezen.");
                return new CsvImportResult(0, 0, 0, errors);
            }
            csv.ReadHeader();
            rowIndex = 1;
        }

        while (await csv.ReadAsync())
        {
            ct.ThrowIfCancellationRequested();
            rowIndex++;

            string chamber;
            string rawDate;
            string hour;
            string determinationCode;
            string caseNumber;
            string status;
            string registry;

            if (hasHeader)
            {
                chamber = GetFieldByAliases(csv, "Chamber", "Kamer");
                rawDate = GetFieldByAliases(csv, "Date", "Datum");
                hour = GetFieldByAliases(csv, "Hour", "Uur", "Tijd");
                determinationCode = GetFieldByAliases(csv, "DeterminationCode", "Bepalingscode", "Vaststellingscode", "Code");
                caseNumber = GetFieldByAliases(csv, "CaseNumber", "Rolnummer", "Zaaknummer");
                status = GetFieldByAliases(csv, "Status");
                registry = GetFieldByAliases(csv, "Registry", "Griffie", "Rechtbank");
            }
            else
            {
                chamber = GetFieldSafe(csv, 0);
                rawDate = GetFieldSafe(csv, 1);
                hour = GetFieldSafe(csv, 2);
                determinationCode = GetFieldSafe(csv, 3);
                caseNumber = GetFieldSafe(csv, 4);
                status = GetFieldSafe(csv, 5);
                registry = GetFieldSafe(csv, 6);
            }

            var effectiveRegistry = !string.IsNullOrWhiteSpace(registry)
                ? registry
                : (defaultRegistry ?? string.Empty).Trim();

            if (string.IsNullOrWhiteSpace(effectiveRegistry))
            {
                errors.Add($"Rij {rowIndex}: Rechtbank (Registry) ontbreekt.");
                continue;
            }

            if (string.IsNullOrWhiteSpace(caseNumber))
            {
                errors.Add($"Rij {rowIndex}: Rolnummer (CaseNumber) ontbreekt.");
                continue;
            }

            if (!DateOnly.TryParseExact(
                    rawDate,
                    new[] { "yyyy-MM-dd", "dd/MM/yyyy", "d/M/yyyy", "dd-MM-yyyy", "d-M-yyyy" },
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var parsedDate))
            {
                errors.Add($"Rij {rowIndex} ({caseNumber}): Ongeldige datum '{rawDate}'.");
                continue;
            }

            importedCases.Add(new CaseDto
            {
                Date = parsedDate.ToString("yyyy-MM-dd"),
                Hour = hour,
                Chamber = chamber,
                CaseNumber = caseNumber,
                DeterminationCode = determinationCode,
                Status = string.IsNullOrWhiteSpace(status) ? "Gepland" : status,
                Registry = effectiveRegistry
            });
        }

        int createdCount = 0;
        int updatedCount = 0;

        if (importedCases.Count > 0)
        {
            lock (_store.Cases)
            {
                // Synchroniseer Registry-schrijfwijze met reeds bestaande crawler-data op basis van CourtId-voorvoegsel (bv. "210100-010000")
                foreach (var incoming in importedCases)
                {
                    var idPrefix = incoming.Registry.Contains(" - ")
                        ? incoming.Registry.Split(" - ")[0].Trim()
                        : string.Empty;

                    if (!string.IsNullOrEmpty(idPrefix))
                    {
                        var existingCrawlerRegistry = _store.Cases
                            .Select(c => c.Registry)
                            .FirstOrDefault(r =>
                                r.StartsWith(idPrefix + " ", StringComparison.OrdinalIgnoreCase) ||
                                r.StartsWith(idPrefix + "-", StringComparison.OrdinalIgnoreCase));

                        if (!string.IsNullOrWhiteSpace(existingCrawlerRegistry))
                        {
                            incoming.Registry = existingCrawlerRegistry;
                        }
                    }
                }

                if (replaceExisting)
                {
                    var targetRegistries = importedCases
                        .Select(c => c.Registry)
                        .Distinct(StringComparer.OrdinalIgnoreCase)
                        .ToHashSet(StringComparer.OrdinalIgnoreCase);

                    _store.Cases.RemoveAll(c => targetRegistries.Contains(c.Registry));
                }

                int nextId = _store.Cases.Count > 0 ? _store.Cases.Max(c => c.Id) + 1 : 1;

                foreach (var incoming in importedCases)
                {
                    var existing = _store.Cases.FirstOrDefault(c =>
                        string.Equals(c.Registry, incoming.Registry, StringComparison.OrdinalIgnoreCase) &&
                        string.Equals(c.CaseNumber, incoming.CaseNumber, StringComparison.OrdinalIgnoreCase) &&
                        string.Equals(c.Date, incoming.Date, StringComparison.OrdinalIgnoreCase));

                    if (existing is not null)
                    {
                        if(existing.Chamber != incoming.Chamber)
                        {
                            existing.SortOrder = 0;
                        }
                        existing.Hour = incoming.Hour;
                        existing.Chamber = incoming.Chamber;
                        existing.DeterminationCode = incoming.DeterminationCode;
                        updatedCount++;
                    }
                    else
                    {
                        incoming.Id = nextId++;
                        _store.Cases.Add(incoming);
                        createdCount++;
                    }
                }
                _store.AssignSortOrders();
            }
        }

        return new CsvImportResult(importedCases.Count, createdCount, updatedCount, errors);
    }

    private static string DecodeCsvBytes(byte[] bytes)
    {
        try
        {
            var strictUtf8 = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);
            return strictUtf8.GetString(bytes);
        }
        catch (DecoderFallbackException)
        {
            return Encoding.Latin1.GetString(bytes);
        }
    }

    private static bool IsHeaderRow(string firstLine, string delimiter)
    {
        var knownHeaders = new[] { "casenumber", "rolnummer", "zaaknummer", "date", "datum", "chamber", "kamer", "registry", "griffie", "rechtbank" };
        var cols = firstLine.Split(delimiter);
        return cols.Any(c => knownHeaders.Contains(c.Trim().TrimStart('\uFEFF').ToLowerInvariant()));
    }

    private static string GetFieldSafe(CsvReader csv, int index)
    {
        return csv.TryGetField<string>(index, out var value) ? (value ?? string.Empty).Trim() : string.Empty;
    }

    private static string GetFieldByAliases(CsvReader csv, params string[] aliases)
    {
        var headers = csv.HeaderRecord;
        if (headers is null)
            return string.Empty;

        for (int i = 0; i < headers.Length; i++)
        {
            var cleanHeader = headers[i].Trim().TrimStart('\uFEFF');
            if (aliases.Any(a => string.Equals(cleanHeader, a, StringComparison.OrdinalIgnoreCase)))
            {
                return GetFieldSafe(csv, i);
            }
        }
        return string.Empty;
    }
}