using HVBA.Backend.Data;
using HVBA.Backend.Hubs;
using HVBA.Backend.Models;
using HVBA.Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace HVBA.Backend.Controllers
{
    [ApiController]
    [Route("api/courts")]
    //[Authorize(Roles = "admin")] later terug aanzetten//
    public class CourtsController : ControllerBase
    {
        private CourtDataStore _courtStore;
        private readonly CaseDataStore _caseStore;
        private readonly IJusticeScheduleService _justiceService;
        private readonly IHubContext<CasesHub> _hubContext;
        private readonly ILogger<CourtsController> _logger;
        private readonly IJuridictionsService _juridictions;

        public CourtsController(
            CourtDataStore courtStore,
            CaseDataStore caseStore,
            IJusticeScheduleService justiceService,
            IHubContext<CasesHub> hubContext,
            ILogger<CourtsController> logger,
            IJuridictionsService juridictions
            )
        {
            _courtStore = courtStore;
            _caseStore = caseStore;
            _justiceService = justiceService;
            _hubContext = hubContext;
            _logger = logger;
            _juridictions = juridictions;
        }

        [HttpGet(Name = "GetCourts")]
        public ActionResult<IEnumerable<CourtDto>> GetCourts()
        {
            foreach (var court in _courtStore.AllCourts)
            {
                court.CaseCount = _caseStore.Cases.Count(c => c.Registry == court.DisplayName);
            }
            
            return Ok(_courtStore.AllCourts);
        }

        [HttpGet("juridictions")]
        public async Task<ActionResult<IReadOnlyList<JuridictionOption>>> GetJuridictions(
            [FromQuery] string? search,
            [FromQuery] string? lg = "nl",
            CancellationToken ct = default)
        {
            var items = await _juridictions.GetJuridictionsAsync(search, lg, ct);
            _logger.LogInformation("Opgehaalde juridicties: {Count} items -> {@Items}", items.Count, items);
            return Ok(items);
        }

        [HttpPost("juridictions")]
        public async Task<ActionResult> PostJuridictions(List<CourtDto> courts)
        {
            _logger.LogInformation(courts.ToString());

            _courtStore.AllCourts = courts;

            var cases = await _justiceService.GetCasesForDateAsync(DateTime.Today);

            if (cases.Count > 0)
            {
                lock (_caseStore.Cases)
                {
                    _caseStore.Cases.Clear();
                    _caseStore.Cases.AddRange(cases);
                }

                await SendVisibleCasesAsync();
            }

            _logger.LogInformation("Manuele import via admin: {Count} zaken", cases.Count);

            return Ok(new { count = cases.Count });
        }

        [HttpPost("active/{id}")]
        public async Task<ActionResult<CourtDto>> ActivateCourt(string id)
        {
            var court = _courtStore.AllCourts.FirstOrDefault(c => c.Id == id);

            if (court is null)
            {
                return NotFound();
            }

            court.IsActive = true;
            await SendVisibleCasesAsync();
            _logger.LogInformation("Rechtbank {Court} zichtbaar gemaakt", court.DisplayName);

            return Ok(court);
        }

        [HttpDelete("active/{id}")]
        public async Task<IActionResult> DeactivateCourt(string id)
        {
            var court = _courtStore.AllCourts.FirstOrDefault(c => c.Id == id);

            if (court is null)
            {
                return NotFound();
            }

            court.IsActive = false;
            await SendVisibleCasesAsync();
            _logger.LogInformation("Rechtbank {Court} verborgen", court.DisplayName);

            return NoContent();
        }

        [HttpPost("import")]
        public async Task<IActionResult> ImportNow()
        {
            var cases = await _justiceService.GetCasesForDateAsync(DateTime.Today);

            if (cases.Count > 0)
            {
                lock (_caseStore.Cases)
                {
                    _caseStore.Cases.Clear();
                    _caseStore.Cases.AddRange(cases);
                }

                await SendVisibleCasesAsync();
            }

            _logger.LogInformation("Manuele import via admin: {Count} zaken", cases.Count);

            return Ok(new { count = cases.Count });
        }

        private async Task SendVisibleCasesAsync()
        {
            var visibleCases = _caseStore.Cases
                .Where(c => !_courtStore.IsHidden(c.Registry))
                .OrderBy(c => c.Hour)
                .ToList();

            await _hubContext.Clients.All.SendAsync("CasesUpdated", visibleCases);
        }
    }
}