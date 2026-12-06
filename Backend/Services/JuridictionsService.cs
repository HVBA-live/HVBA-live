using System.Text.Json;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services;

public class JuridictionsService : IJuridictionsService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<JuridictionsService> _logger;

    public JuridictionsService(HttpClient httpClient, ILogger<JuridictionsService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<IReadOnlyList<JuridictionOption>> GetJuridictionsAsync(
        string? search,
        string lg = "nl",
        CancellationToken ct = default)
    {
        var query = Uri.EscapeDataString(search?.Trim() ?? string.Empty);
        var lang = Uri.EscapeDataString(string.IsNullOrWhiteSpace(lg) ? "nl" : lg.Trim());

        var url = $"cgi-main/ajax-request-json.pl?requete=json_list&liste=juridiction&backend=N&search={query}&lg={lang}";

        try
        {
            var json = await _httpClient.GetStringAsync(url, ct);
            _logger.LogInformation("Juridictions raw length: {Length}, first 200: {Preview}",
            json.Length, json[..Math.Min(json.Length, 200)]);
            using var doc = JsonDocument.Parse(json);

            var rawItems = ExtractRawItems(doc.RootElement);

            return rawItems
                .Where(item => string.IsNullOrWhiteSpace(item.Message) && !string.IsNullOrWhiteSpace(item.Id))
                .Select(item =>
                {
                    var id = item.Id!.Trim();
                    var typeJur = item.TypeJuridiction ?? string.Empty;
                    var canton = item.Canton ?? string.Empty;
                    var division = item.Division ?? string.Empty;

                    var formattedType = typeJur.Contains('-')
                        ? typeJur.Replace("-", canton)
                        : $"{typeJur}{canton}";

                    return new JuridictionOption(
                        Id: id,
                        Label: $"{id} - {formattedType}".Trim(),
                        Canton: canton,
                        Division: division
                    );
                })
                .ToList();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Juridicties ophalen mislukt voor zoekterm '{Search}'", search);
            return [];
        }
    }

    private static List<RawJuridictionItem> ExtractRawItems(JsonElement root)
    {
        if (root.ValueKind == JsonValueKind.Array)
            return root.Deserialize<List<RawJuridictionItem>>() ?? [];

        if (root.ValueKind == JsonValueKind.Object &&
            root.TryGetProperty("data", out var dataProp) &&
            dataProp.ValueKind == JsonValueKind.Array)
            return dataProp.Deserialize<List<RawJuridictionItem>>() ?? [];

        return [];
    }
}