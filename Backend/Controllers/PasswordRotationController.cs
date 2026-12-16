using System.Text.Json;
using HVBA.Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HVBA.Backend.Controllers;

public class PolicePasswordSettings
{
    public bool AutoResetEnabled { get; set; } = true;
    public int IntervalDays { get; set; } = 7;
    public DateTime? LastResetUtc { get; set; }
}

public interface IPolicePasswordSettingsStore
{
    PolicePasswordSettings Get();
    void Save(PolicePasswordSettings settings);
    void UpdateLastReset(DateTime utcNow);
}

public class FilePolicePasswordSettingsStore : IPolicePasswordSettingsStore
{
    private readonly string _filePath;
    private readonly object _lock = new();

    public FilePolicePasswordSettingsStore(IWebHostEnvironment env)
    {
        var dir = Path.Combine(env.ContentRootPath, "App_Data");
        Directory.CreateDirectory(dir);
        _filePath = Path.Combine(dir, "police-password-settings.json");
    }

    public PolicePasswordSettings Get()
    {
        lock (_lock)
        {
            if (!File.Exists(_filePath))
            {
                return new PolicePasswordSettings();
            }

            var json = File.ReadAllText(_filePath);
            return JsonSerializer.Deserialize<PolicePasswordSettings>(json) ?? new PolicePasswordSettings();
        }
    }

    public void Save(PolicePasswordSettings settings)
    {
        lock (_lock)
        {
            var current = Get();
            settings.IntervalDays = Math.Clamp(settings.IntervalDays, 1, 365);
            settings.LastResetUtc ??= current.LastResetUtc;
            File.WriteAllText(_filePath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true }));
        }
    }

    public void UpdateLastReset(DateTime utcNow)
    {
        lock (_lock)
        {
            var current = Get();
            current.LastResetUtc = utcNow;
            File.WriteAllText(_filePath, JsonSerializer.Serialize(current, new JsonSerializerOptions { WriteIndented = true }));
        }
    }
}

[ApiController]
[Route("api/admin/police-password")]
[Authorize(Roles = "admin")]
public class PasswordRotationController : ControllerBase
{
    private readonly IPolicePasswordSettingsStore _store;
    private readonly IKeycloakPasswordResetService _resetService;

    public PasswordRotationController(
        IPolicePasswordSettingsStore store,
        IKeycloakPasswordResetService resetService)
    {
        _store = store;
        _resetService = resetService;
    }

    [HttpGet]
    public ActionResult<PolicePasswordSettings> GetSettings()
    {
        return Ok(_store.Get());
    }

    [HttpPut]
    public ActionResult<PolicePasswordSettings> UpdateSettings([FromBody] PolicePasswordSettings dto)
    {
        if (dto.IntervalDays < 1 || dto.IntervalDays > 365)
        {
            return BadRequest("Het aantal dagen moet tussen 1 en 365 liggen.");
        }

        _store.Save(dto);
        return Ok(_store.Get());
    }

    [HttpPost("reset-now")]
    public async Task<IActionResult> ResetNow()
    {
        await _resetService.ResetUserPasswordAndSendEmailAsync();
        return Ok(_store.Get());
    }
}