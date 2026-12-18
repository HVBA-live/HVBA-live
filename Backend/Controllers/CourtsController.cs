using HVBA.Backend.Data;
using HVBA.Backend.Hubs;
using HVBA.Backend.Models;
using HVBA.Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace HVBA.Backend.Controllers
{
    public record UpdateCourtSourceRequest(string DataSource);

    [ApiController]
    [Route("api/courts")]
    //[Authorize(Roles = "admin")] later terug aanzetten//
    public class CourtsController : ControllerBase
    {
        private readonly CourtDataStore _courtStore;
        private readonly CaseDataStore _caseStore;
        private readonly IHubContext<CasesHub> _hubContext;
        private readonly ILogger<CourtsController> _logger;
        private readonly IJuridictionsService _juridictions;

        public CourtsController(
            CourtDataStore courtStore,
            CaseDataStore caseStore,
            IHubContext<CasesHub> hubContext,
            ILogger<CourtsController> logger,
            IJuridictionsService juridictions)
        {
            _courtStore = courtStore;
            _caseStore = caseStore;
            _hubContext = hubContext;
            _logger = logger;
            _juridictions = juridictions;
        }

        [HttpGet(Name = "GetCourts")]
        public ActionResult<IEnumerable<CourtDto>> GetCourts()
        {
            lock (_caseStore.Cases)
            {
                foreach (var court in _courtStore.AllCourts)
                {
                    court.CaseCount = _caseStore.Cases.Count(c =>
                        string.Equals(c.Registry, court.DisplayName, StringComparison.OrdinalIgnoreCase) ||
                        c.Registry.StartsWith(court.Id + " ", StringComparison.OrdinalIgnoreCase) ||
                        c.Registry.StartsWith(court.Id + "-", StringComparison.OrdinalIgnoreCase));
                }
            }

            return Ok(_courtStore.AllCourts);
        }

        [HttpGet("juridictions")]
        public async Task<ActionResult<IReadOnlyList<JuridictionOption>>> GetJuridictions(
            [FromQuery] string? search,
            [FromQuery] string? lg = "nl",
            CancellationToken ct = default)
        {
            var items = await _juridictions.GetJuridictionsAsync(search, lg ?? "nl", ct);
            _logger.LogInformation("Opgehaalde juridicties: {Count} items", items.Count);
            return Ok(items);
        }

        [HttpPost("juridictions")]
        public async Task<ActionResult> PostJuridictions(List<CourtDto> courts)
        {
            var existingSources = _courtStore.AllCourts.ToDictionary(
                c => c.Id,
                c => c.DataSource,
                StringComparer.OrdinalIgnoreCase);

            foreach (var court in courts)
            {
                if (existingSources.TryGetValue(court.Id, out var savedSource))
                {
                    court.DataSource = savedSource;
                }
            }

            _courtStore.AllCourts = courts;

            await SendVisibleCasesAsync();
            _logger.LogInformation("Rechtbanken bijgewerkt ({Count} rechtbanken)", _courtStore.AllCourts.Count);

            return Ok(new { count = _caseStore.Cases.Count });
        }

        [HttpPatch("{id}/source")]
        public ActionResult<CourtDto> UpdateDataSource(string id, [FromBody] UpdateCourtSourceRequest request)
        {
            var court = _courtStore.AllCourts.FirstOrDefault(c => c.Id == id);
            if (court is null)
            {
                return NotFound();
            }

            if (request.DataSource is not ("crawl" or "csv"))
            {
                return BadRequest(new { message = "Ongeldige bron. Kies 'crawl' of 'csv'." });
            }

            court.DataSource = request.DataSource;
            _logger.LogInformation("Databron van {Court} ingesteld op {Source}", court.DisplayName, court.DataSource);

            return Ok(court);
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
            await SendVisibleCasesAsync();
            _logger.LogInformation("Crawlen is uitgeschakeld; huidige {Count} zaken opnieuw verstuurd", _caseStore.Cases.Count);

            return Ok(new { count = _caseStore.Cases.Count });
        }

        private async Task SendVisibleCasesAsync()
        {
            List<CaseDto> visibleCases;
            lock (_caseStore.Cases)
            {
                visibleCases = _caseStore.Cases
                    .Where(c => !_courtStore.IsHidden(c.Registry))
                    .OrderBy(c => c.Chamber)
                    .ThenBy(c => c.SortOrder)
                    .ToList();
            }

            await _hubContext.Clients.All.SendAsync("CasesUpdated", visibleCases);
        }
    }
}