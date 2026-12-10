using System.Globalization;
using System.Text.RegularExpressions;
using AngleSharp.Html.Parser;
using HVBA.Backend.Data;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public class JusticeScheduleService : IJusticeScheduleService
    {
        private readonly HttpClient _httpClient;
        private readonly CourtDataStore _courtStore;
        private readonly ILogger<JusticeScheduleService> _logger;
        private bool _accessDenied;
        private readonly IConfiguration _configuration;

        public JusticeScheduleService(HttpClient httpClient, CourtDataStore courtStore, ILogger<JusticeScheduleService> logger, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _courtStore = courtStore;
            _logger = logger;
            _configuration = configuration;
        }

        public async Task<List<CaseDto>> GetCasesForDateAsync(DateTime date)
        {
            var cases = new List<CaseDto>();
            var dateText = date.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture); // voor de URL: 03/12/2026
            var isoDate = date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);  // voor de CaseDto: 2026-12-03

            _accessDenied = false;
            var delaySeconds = _configuration.GetValue("JusticeImport:DelaySeconds", 25);

            foreach (var court in _courtStore.AllCourts.ToList())
            {
                if (!_accessDenied && court.IsActive)
                {
                    await AddCasesFromCourtAsync(cases, dateText, isoDate, court);

                    await Task.Delay(TimeSpan.FromSeconds(delaySeconds));
                }
            }

            _logger.LogInformation("{Count} zaken opgehaald van {Courts} rechtbanken", cases.Count, _courtStore.AllCourts.Count);

            return cases;
        }

        private async Task AddCasesFromCourtAsync(List<CaseDto> cases, string dateText, string isoDate, CourtDto court)
        {
            try
            {
                var url = "cgi-dossier/ajax-request-html.pl?request=show_fixations_list&lg=nl" +
                          $"&jur_num={court.JurNum}&jur_annexe={court.JurAnnexe}&type_juridiction={court.Type}" +
                          $"&canton={court.Canton}&date_audience={dateText}";

                var html = await _httpClient.GetStringAsync(url);
                if (html.Contains("Access Denied"))
                {
                    _accessDenied = true;
                    _logger.LogWarning("{Court}: 'Access Denied' van dossier.just.fgov.be, import gestopt", court.DisplayName);
                }
                else
                {
                    var parser = new HtmlParser();
                    var document = await parser.ParseDocumentAsync(html);

                    var count = 0;

                    foreach (var row in document.QuerySelectorAll("tbody tr"))
                    {
                        var cells = row.QuerySelectorAll("td").Select(td => td.TextContent.Trim()).ToList();

                        var dateCell = cells.FindIndex(cell => Regex.IsMatch(cell, @"^\d{2}/\d{2}/\d{4}$"));

                        if (dateCell >= 1 && cells.Count >= dateCell + 4)
                        {
                            cases.Add(new CaseDto
                            {
                                Id = cases.Count + 1,
                                CaseNumber = cells[0].Replace(" ", ""), // "2025 / AR / 1851" -> "2025/AR/1851"
                                Date = isoDate,
                                Hour = cells[dateCell + 1],
                                Chamber = cells[dateCell + 2],
                                DeterminationCode = cells[dateCell + 3].Replace("par.", "§"), // "747par.2" -> "747§2"
                                Status = "Gepland",
                                Registry = court.DisplayName
                            });
                            count++;
                        }
                    }

                    _logger.LogInformation("{Court}: {Count} zaken opgehaald voor {Date}", court.DisplayName, count, dateText);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "{Court}: ophalen voor {Date} mislukt", court.DisplayName, dateText);
            }
        }
    }
}