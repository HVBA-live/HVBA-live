using HVBA.Backend.Data;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services;

public class JuridictionsService : IJuridictionsService
{
    private readonly CaseDataStore _caseStore;
    private readonly ILogger<JuridictionsService> _logger;

    public JuridictionsService(CaseDataStore caseStore, ILogger<JuridictionsService> logger)
    {
        _caseStore = caseStore;
        _logger = logger;
    }

    public Task<IReadOnlyList<JuridictionOption>> GetJuridictionsAsync(
        string? search,
        string lg = "nl",
        CancellationToken ct = default)
    {
        var query = search?.Trim() ?? string.Empty;

        List<string> registries;
        lock (_caseStore.Cases)
        {
            registries = _caseStore.Cases
                .Select(c => c.Registry)
                .Where(r => !string.IsNullOrWhiteSpace(r))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(r => r)
                .ToList();
        }

        if (!string.IsNullOrWhiteSpace(query))
        {
            registries = registries
                .Where(r => r.Contains(query, StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        var items = registries
            .Select((registry, index) => new JuridictionOption(
                Id: (index + 1).ToString(),
                DisplayName: registry,
                Canton: string.Empty,
                JurNum: string.Empty,
                Type: 0,
                JurAnnexe: string.Empty,
                IsActive: true
            ))
            .ToList();

        _logger.LogInformation("Juridicties lokaal geladen uit CaseDataStore: {Count} items", items.Count);

        return Task.FromResult<IReadOnlyList<JuridictionOption>>(items);
    }
}