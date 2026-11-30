using HVBA.Backend.Data;

namespace HVBA.Backend.Services
{
    public class JusticeImportService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly CaseDataStore _dataStore;
        private readonly ILogger<JusticeImportService> _logger;
        private DateTime _lastImportDate = DateTime.MinValue;

        public JusticeImportService(IServiceScopeFactory scopeFactory, CaseDataStore dataStore, ILogger<JusticeImportService> logger)
        {
            _scopeFactory = scopeFactory;
            _dataStore = dataStore;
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
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var justiceService = scope.ServiceProvider.GetRequiredService<IJusticeScheduleService>();

                var cases = await justiceService.GetCasesForDateAsync(DateTime.Today);

                // alleen vervangen als er iets binnenkwam, anders blijft de testdata staan
                if (cases.Count > 0)
                {
                    _dataStore.Cases.Clear();
                    _dataStore.Cases.AddRange(cases);
                    _lastImportDate = DateTime.Today;
                }

                _logger.LogInformation("{Count} zaken in de CaseDataStore gezet", cases.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Import van de zaken mislukt");
            }
        }
    }
}