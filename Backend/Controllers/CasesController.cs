using System.Security.Claims;
using HVBA.Backend.Data;
using HVBA.Backend.Hubs;
using HVBA.Backend.Models;
using HVBA.Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace HVBA.Backend.Controllers
{
    public record SubscriptionRequestDto(string? UserId, string? Email);
    public record LateReasonRequestDto(string? Reason, string? Name);
    public record JudgeMessageRequestDto(string? Message, string? Name); 

    [ApiController]
    [Route("api/cases")]
    //[Authorize] later terug aanzetten//
    public class CasesController : ControllerBase
    {
        private readonly CaseDataStore _dataStore;
        private readonly CsvImportService _csvImportService;
        private readonly ILogger<CasesController> _logger;
        private readonly IHubContext<CasesHub> _hubContext;
        private readonly CourtDataStore _courtStore;
        private readonly IEmailService _emailService;

        public CasesController(
            CaseDataStore dataStore,
            CsvImportService csvImportService,
            ILogger<CasesController> logger,
            IHubContext<CasesHub> hubContext,
            CourtDataStore courtStore,
            IEmailService emailService)
        {
            _dataStore = dataStore;
            _csvImportService = csvImportService;
            _logger = logger;
            _hubContext = hubContext;
            _courtStore = courtStore;
            _emailService = emailService;
        }

        private string? ResolveUserId(string? fallbackUserId)
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue("sub")
                ?? fallbackUserId;
        }

        private string? ResolveUserEmail(string? fallbackEmail)
        {
            return User.FindFirstValue(ClaimTypes.Email)
                ?? User.FindFirstValue("email")
                ?? fallbackEmail;
        }

        private string? ResolveUserName(string? fallbackName)
        {
            var name = User.FindFirstValue("name");
            if (!string.IsNullOrWhiteSpace(name))
            {
                return name;
            }

            var firstName = User.FindFirstValue(ClaimTypes.GivenName) ?? User.FindFirstValue("given_name");
            var lastName = User.FindFirstValue(ClaimTypes.Surname) ?? User.FindFirstValue("family_name");
            var fullName = $"{firstName} {lastName}".Trim();

            return string.IsNullOrWhiteSpace(fullName) ? fallbackName?.Trim() : fullName;
        }

        private async Task NotifySubscribersAsync(CaseDto caseItem, string subject, string body)
        {
            var recipients = caseItem.SubscriberEmails.Values
                    .Where(e => !string.IsNullOrWhiteSpace(e))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();

            foreach (var email in recipients)
            {
                try
                {
                    await _emailService.SendEmailAsync(email, subject, body);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Kon notificatiemail niet versturen naar {Email} voor zaak {CaseNumber}", email, caseItem.CaseNumber);
                }
            }
        }

        [HttpGet]
        public ActionResult<IEnumerable<CaseDto>> GetCases([FromQuery] string? userId = null)
        {
            var currentUserId = ResolveUserId(userId);
            _logger.LogInformation("Alle zaken werden opgevraagd voor gebruiker {UserId}", currentUserId ?? "anoniem");

            var cases = _dataStore.Cases
                //.Where(c => !_courtStore.IsHidden(c.Registry))
                .OrderBy(c => c.Chamber)
                .ThenBy(c => c.SortOrder)
                .Select(c => new CaseDto
                {
                    Id = c.Id,
                    Date = c.Date,
                    Hour = c.Hour,
                    Chamber = c.Chamber,
                    CaseNumber = c.CaseNumber,
                    DeterminationCode = c.DeterminationCode,
                    Status = c.Status,
                    Registry = c.Registry,
                    IsPoliceConfirmed = c.IsPoliceConfirmed,
                    LateReason = c.LateReason,
                    LateReasonAt = c.LateReasonAt,
                    LateReasonBy = c.LateReasonBy,
                    SortOrder = c.SortOrder,
                    JudgeMessage = c.JudgeMessage,
                    JudgeMessageAt = c.JudgeMessageAt,
                    JudgeMessageBy = c.JudgeMessageBy,
                    SubscriberIds = c.SubscriberIds,
                    IsSubscribed = !string.IsNullOrEmpty(currentUserId) && c.SubscriberIds.Contains(currentUserId)
                });

            return Ok(cases);
        }

        [HttpPost("{caseId:int}/subscribe")]
        //[Authorize] later terug aanzetten samen met Program.cs//
        public async Task<IActionResult> ToggleSubscription(int caseId, [FromBody] SubscriptionRequestDto? request)
        {
            var currentUserId = ResolveUserId(request?.UserId);
            var currentUserEmail = ResolveUserEmail(request?.Email);

            if (string.IsNullOrWhiteSpace(currentUserId))
            {
                return Unauthorized(new { message = "Je moet ingelogd zijn om te kunnen abonneren." });
            }

            if (string.IsNullOrWhiteSpace(currentUserEmail))
            {
                return BadRequest(new { message = "Er is geen geldig e-mailadres gekoppeld aan dit account." });
            }

            var caseFromStore = _dataStore.Cases.FirstOrDefault(c => c.Id == caseId);
            if (caseFromStore is null)
            {
                return NotFound();
            }

            bool isSubscribed;
            if (caseFromStore.SubscriberIds.Contains(currentUserId))
            {
                caseFromStore.SubscriberIds.Remove(currentUserId);
                caseFromStore.SubscriberEmails.Remove(currentUserId);
                isSubscribed = false;
            }
            else
            {
                caseFromStore.SubscriberIds.Add(currentUserId);
                caseFromStore.SubscriberEmails[currentUserId] = currentUserEmail.Trim();
                isSubscribed = true;
            }

            var subscriberCount = caseFromStore.SubscriberIds.Count;
            await _hubContext.Clients.All.SendAsync("CaseSubscriptionChanged", caseId, subscriberCount);

            return Ok(new { isSubscribed, subscriberCount });
        }

        [HttpPost("{caseId:int}/police-confirm")]
        public async Task<IActionResult> TogglePoliceConfirmation(int caseId)
        {
            var caseFromStore = _dataStore.Cases.FirstOrDefault(c => c.Id == caseId);

            if (caseFromStore is null)
            {
                return NotFound();
            }

            caseFromStore.IsPoliceConfirmed = !caseFromStore.IsPoliceConfirmed;

            _logger.LogInformation(
                "Politiebevestiging voor zaak {CaseId} gewijzigd naar {IsConfirmed}",
                caseId, caseFromStore.IsPoliceConfirmed);

            await _hubContext.Clients.All.SendAsync(
                "CasePoliceConfirmed",
                caseId,
                caseFromStore.IsPoliceConfirmed);

            return Ok(new { isPoliceConfirmed = caseFromStore.IsPoliceConfirmed });
        }

        [HttpPost("{caseId:int}/late-reason")]
        public async Task<IActionResult> SetLateReason(int caseId, [FromBody] LateReasonRequestDto request)
        {
            var reason = request.Reason?.Trim();

            if (string.IsNullOrWhiteSpace(reason) || reason.Length > 500)
            {
                return BadRequest(new { message = "De reden moet tussen 1 en 500 tekens lang zijn." });
            }

            var caseFromStore = _dataStore.Cases.FirstOrDefault(c => c.Id == caseId);

            if (caseFromStore is null)
            {
                return NotFound();
            }

            caseFromStore.LateReason = reason;
            caseFromStore.LateReasonAt = DateTime.UtcNow;
            caseFromStore.LateReasonBy = ResolveUserName(request.Name);

            _logger.LogInformation("Reden te laat doorgegeven voor zaak {CaseId}", caseId);

            await _hubContext.Clients.All.SendAsync(
                "CaseLateReasonAdded",
                caseId,
                caseFromStore.LateReason,
                caseFromStore.LateReasonAt,
                caseFromStore.LateReasonBy);

            return Ok(new
            {
                lateReason = caseFromStore.LateReason,
                lateReasonAt = caseFromStore.LateReasonAt,
                lateReasonBy = caseFromStore.LateReasonBy,
            });
        }

        [HttpPost("{caseId:int}/judge-message")]
        public async Task<IActionResult> SetJudgeMessage(int caseId, [FromBody] JudgeMessageRequestDto request)
        {
            var message = request.Message?.Trim();

            if (string.IsNullOrWhiteSpace(message) || message.Length > 500)
            {
                return BadRequest(new { message = "Het bericht moet tussen 1 en 500 tekens lang zijn." });
            }

            var caseFromStore = _dataStore.Cases.FirstOrDefault(c => c.Id == caseId);

            if (caseFromStore is null)
            {
                return NotFound();
            }

            caseFromStore.JudgeMessage = message;
            caseFromStore.JudgeMessageAt = DateTime.UtcNow;
            caseFromStore.JudgeMessageBy = ResolveUserName(request.Name);

            _logger.LogInformation("Bericht van de rechter voor zaal {CaseId}", caseId);

            await _hubContext.Clients.All.SendAsync(
                "CaseJudgeMessageAdded",
                caseId,
                caseFromStore.JudgeMessage,
                caseFromStore.JudgeMessageAt,
                caseFromStore.JudgeMessageBy);

            var subject = $"Uw Dossier Live: wijziging zaak {caseFromStore.CaseNumber}";
            var body =
             $"Beste,\n\n" +
             $"Er is een wijziging voor een zaak die je volgt:\n\n" +
             $"\"{caseFromStore.JudgeMessage}\"\n\n" +
             $"- Rolnummer: {caseFromStore.CaseNumber}\n" +
             $"- Kamer: {caseFromStore.Chamber}\n" +
             $"- Datum: {caseFromStore.Date}\n" +
             $"- Gepland uur: {caseFromStore.Hour}\n\n" +
             $"Met vriendelijke groet,\nUw Dossier Live";

            await NotifySubscribersAsync(caseFromStore, subject, body);

            return Ok(new
            {
                judgeMessage = caseFromStore.JudgeMessage,
                judgeMessageAt = caseFromStore.JudgeMessageAt,
                judgeMessageBy = caseFromStore.JudgeMessageBy,
            });
        }

        [HttpPost("import")]
        //[Authorize(Roles = "admin")] later terug aanzetten//
        public async Task<ActionResult<CsvImportResult>> ImportCsv(
            IFormFile file,
            [FromForm] string? registry,
            [FromForm] bool replaceExisting = false,
            CancellationToken ct = default)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest(new { message = "Selecteer een geldig CSV-bestand." });
            }

            if (!file.FileName.EndsWith(".csv", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Alleen .csv-bestanden worden ondersteund." });
            }

            if (string.IsNullOrWhiteSpace(registry))
            {
                return BadRequest(new { message = "Selecteer eerst een rechtbank." });
            }

            await using var stream = file.OpenReadStream();
            var result = await _csvImportService.ImportCsvAsync(stream, registry, replaceExisting, ct);

            var updatedCases = _dataStore.Cases.OrderBy(c => c.Chamber).ThenBy(c => c.SortOrder).ToList();
            await _hubContext.Clients.All.SendAsync("CasesUpdated", updatedCases, ct);

            return Ok(result);
        }

        [HttpPatch("{caseId:int}/status")]
        //[Authorize(Roles = "justitie,admin")] later terug aanzetten//
        public async Task<IActionResult> UpdateCaseStatus(int caseId, CasesStatusForUpdateDto statusForUpdate)
        {
            var caseFromStore = _dataStore.Cases.FirstOrDefault(c => c.Id == caseId);

            if (caseFromStore is null)
            {
                return NotFound();
            }

            var previousStatus = caseFromStore.Status;
            caseFromStore.Status = statusForUpdate.Status;

            await _hubContext.Clients.All.SendAsync("CaseStatusChanged", caseId, statusForUpdate.Status);

            // Verstuur e-mail via Gmail SMTP zodra de zaak gestart wordt
            var triggerStatuses = new[] { "Bezig", "Start binnenkort" };
            if (!string.Equals(previousStatus, statusForUpdate.Status, StringComparison.OrdinalIgnoreCase) &&
                triggerStatuses.Any(s => string.Equals(s, statusForUpdate.Status, StringComparison.OrdinalIgnoreCase)))
            {
                var subject = $"Uw Dosieer Systeem: Zaak {caseFromStore.CaseNumber} — Status: {caseFromStore.Status}";
                var body =
                    $"Beste,\n\n" +
                    $"De zaak waarop je geabonneerd bent is zojuist gestart of start binnenkort:\n\n" +
                    $"- Rolnummer: {caseFromStore.CaseNumber}\n" +
                    $"- Kamer: {caseFromStore.Chamber}\n" +
                    $"- Datum: {caseFromStore.Date}\n" +
                    $"- Gepland uur: {caseFromStore.Hour}\n" +
                    $"- Vaststellingscode: {caseFromStore.DeterminationCode}\n" +
                    $"- Huidige status: {caseFromStore.Status}\n\n" +
                    $"Met vriendelijke groet,\nUw Dossier Live";

                await NotifySubscribersAsync(caseFromStore, subject, body);
            }

            return NoContent();
        }

        [HttpPut("order")]
        public async Task<IActionResult> UpdateOrder([FromBody] CaseOrderUpdateDto request)
        {
            if (request.CaseIds.Count == 0)
            {
                return BadRequest(new {message = "Geef de zaken in de nieuwe volgorde mee."});
            }

            if (request.CaseIds.Distinct().Count() != request.CaseIds.Count)
            {
                return BadRequest( new {message = "Een zaak mag maar 1 keer in de lijst staan."});
            }

            List<CaseDto> updatedCases;

            lock (_dataStore.Cases)
            {
                var chamberCases = _dataStore.Cases
                                   .Where(c => c.Registry == request.Registry && c.Chamber == request.Chamber)
                                   .ToList();

                bool allInChamber = request.CaseIds.All(id => chamberCases.Any(c => c.Id == id));

                if (chamberCases.Count != request.CaseIds.Count || !allInChamber)
                {
                    return BadRequest(new { message = "De lijst komt niet overeen met de zaken van deze kamer." });
                }

                for (int index = 0; index < request.CaseIds.Count; index++)
                {
                    var caseItem = chamberCases.First(c => c.Id == request.CaseIds[index]);
                    caseItem.SortOrder = index + 1;
                }

                updatedCases = _dataStore.Cases
                    .OrderBy(c => c.Chamber)
                    .ThenBy(c => c.SortOrder)
                    .ToList();
            }

            _logger.LogInformation("Volgorde aangepast voor {Registry} kamer {Chamber}", request.Registry, request.Chamber);

            await _hubContext.Clients.All.SendAsync("CasesUpdated", updatedCases);

            return NoContent();
            
        }
    }
}