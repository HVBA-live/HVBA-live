using System.Globalization;
using AngleSharp.Html.Parser;
using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public class JusticeScheduleService : IJusticeScheduleService
    {
        private readonly HttpClient _httpClient;
        private readonly ILogger<JusticeScheduleService> _logger;

        public JusticeScheduleService(HttpClient httpClient, ILogger<JusticeScheduleService> logger)
        {
            _httpClient = httpClient;
            _logger = logger;
        }

        public async Task<List<CaseDto>> GetCasesForDateAsync(DateTime date)
        {
            var cases = new List<CaseDto>();
            var dateText = date.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture); // voor de url
            var isoDate = date.ToString("yy-MM-dd", CultureInfo.InvariantCulture); // voor de CaseDto: 2026-11-30

            await AddCasesFromGriffieAsync(cases, dateText, isoDate, "Burgerlijk", "010000", 75, 1);

            await AddCasesFromGriffieAsync(cases, dateText, isoDate, "Correctioneel", "020100", 76, 3);

            return cases;
        }

        private async Task AddCasesFromGriffieAsync(List<CaseDto> cases, string dateText, string isoDate, string griffieName, string annexe, int type, int dateCell)
        {
            try
            {
                var url = "cgi-dossier/ajax-request-html.pl?request=show_fixations_list&lg=nl" +
                          $"&jur_num=210100&jur_annexe={annexe}&type_juridiction={type}" +
                          $"&canton=201&date_audience={dateText}";

                var html = await _httpClient.GetStringAsync(url);

                var parser = new HtmlParser();
                var document = await parser.ParseDocumentAsync(html);

                var count = 0;

                foreach (var row in document.QuerySelectorAll("tbody tr"))
                {
                    var cells = row.QuerySelectorAll("td").Select(td => td.TextContent.Trim()).ToList();

                    if (cells.Count >= dateCell + 4)
                    {
                        cases.Add(new CaseDto
                        {
                            Id = cases.Count + 1,
                            CaseNumber = cells[0].Replace(" ", ""),                       // "2025 / AR / 1851" -> "2025/AR/1851"
                            Date = isoDate,
                            Hour = cells[dateCell + 1],
                            Chamber = cells[dateCell + 2],
                            DeterminationCode = cells[dateCell + 3].Replace("par.", "§"), // "747par.2" -> "747§2"
                            Status = "Gepland",
                            Regisstry = griffieName
                        });
                        count++;
                    }
                }

                _logger.LogInformation("{Griffie}: {Count} zaken opgehaald voor {Date}", griffieName, count, dateText);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "{Griffie}: ophalen voor {Date} mislukt", griffieName, dateText);
            }
        }
    }
}