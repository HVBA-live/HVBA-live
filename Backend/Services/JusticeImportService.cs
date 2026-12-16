using System.Globalization;
using System.Text.Json;
using HVBA.Backend.Data;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public class JusticeImportService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly CaseDataStore _dataStore;
        private readonly IWebHostEnvironment _environment;
        private readonly IConfiguration _configuration;
        private readonly ILogger<JusticeImportService> _logger;
        private DateTime _lastImportDate = DateTime.MinValue;

        // camelCase, zelfde als de JSON van de API
        private readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web) { WriteIndented = true };

        public JusticeImportService(IServiceScopeFactory scopeFactory, CaseDataStore dataStore, IWebHostEnvironment environment, IConfiguration configuration, ILogger<JusticeImportService> logger)
        {
            _scopeFactory = scopeFactory;
            _dataStore = dataStore;
            _environment = environment;
            _configuration = configuration;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                // alleen importeren bij opstarten of als het een nieuwe dag is
                if (_lastImportDate != DateTime.Today)
                {
                    await ImportTodayAsync();
                }

                // elk uur checken
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }

        private async Task ImportTodayAsync()
        {
            // maximaal 1 poging per dag, ook als ze mislukt
            _lastImportDate = DateTime.Today;

            // Backend/Data/dev-cases.json
            var devCacheFile = Path.Combine(_environment.ContentRootPath, "Data", "dev-cases.json");

            // alleen in Development, en alleen als UseDevCache op true staat
            var useDevCache = _environment.IsDevelopment() && _configuration.GetValue("JusticeImport:UseDevCache", false);

            try
            {
                if (useDevCache)
                {
                    if (File.Exists(devCacheFile))
                    {
                        // zaken uit het bestand, geen request naar Justitie
                        var json = await File.ReadAllTextAsync(devCacheFile);
                        var cachedCases = JsonSerializer.Deserialize<List<CaseDto>>(json, _jsonOptions) ?? [];

                        var today = DateTime.Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                        foreach (var caseItem in cachedCases)
                        {
                            caseItem.Date = today;
                        }

                        ReplaceCases(cachedCases);
                        _logger.LogInformation("Development: {Count} zaken geladen uit {File}, geen request naar Justitie", cachedCases.Count, devCacheFile);
                    }
                    else
                    {
                        // geen bestand: ook niets ophalen, de testdata blijft staan
                        _logger.LogWarning("Development: {File} bestaat nog niet. Zet JusticeImport:UseDevCache op false om 1 keer echte data op te halen", devCacheFile);
                    }
                }
                else
                {
                    using var scope = _scopeFactory.CreateScope();
                    var justiceService = scope.ServiceProvider.GetRequiredService<IJusticeScheduleService>();

                    var cases = await justiceService.GetCasesForDateAsync(DateTime.Today);

                    if (cases.Count > 0)
                    {
                        ReplaceCases(cases);

                        // Development: bewaren, zodat je daarna met UseDevCache = true verder kan
                        if (_environment.IsDevelopment())
                        {
                            await File.WriteAllTextAsync(devCacheFile, JsonSerializer.Serialize(cases, _jsonOptions));
                            _logger.LogInformation("Development: zaken bewaard in {File}", devCacheFile);
                        }
                    }

                    _logger.LogInformation("{Count} zaken opgehaald van Justitie en in de CaseDataStore gezet", cases.Count);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Import van de zaken mislukt");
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