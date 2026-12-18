using System.Globalization;
using System.Text.Json;
using HVBA.Backend.Data;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public class JusticeImportService : BackgroundService
    {
        private readonly CaseDataStore _dataStore;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<JusticeImportService> _logger;
        private DateTime _lastImportDate = DateTime.MinValue;

        private readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web) { WriteIndented = true };

        public JusticeImportService(
            CaseDataStore dataStore,
            IWebHostEnvironment environment,
            ILogger<JusticeImportService> logger)
        {
            _dataStore = dataStore;
            _environment = environment;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                if (_lastImportDate != DateTime.Today)
                {
                    await LoadCasesFromJsonAsync();
                }

                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }

        private async Task LoadCasesFromJsonAsync()
        {
            _lastImportDate = DateTime.Today;

            var casesFile = Path.Combine(_environment.ContentRootPath, "Data", "dev-cases.json");

            try
            {
                if (!File.Exists(casesFile))
                {
                    _logger.LogWarning("Bestand {File} niet gevonden. De standaard testdata uit CaseDataStore blijft staan.", casesFile);
                    return;
                }

                var json = await File.ReadAllTextAsync(casesFile);
                var cachedCases = JsonSerializer.Deserialize<List<CaseDto>>(json, _jsonOptions) ?? [];

                var today = DateTime.Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                foreach (var caseItem in cachedCases)
                {
                    caseItem.Date = today;
                }

                ReplaceCases(cachedCases);
                _logger.LogInformation("{Count} zaken geladen uit {File}.", cachedCases.Count, casesFile);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Laden van de zaken uit {File} mislukt.", casesFile);
            }
        }

        private void ReplaceCases(List<CaseDto> cases)
        {
            lock (_dataStore.Cases)
            {
                _dataStore.Cases.Clear();
                _dataStore.Cases.AddRange(cases);
                _dataStore.AssignSortOrders();
            }
        }
    }
}