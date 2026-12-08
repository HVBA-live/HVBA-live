using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public interface IJuridictionsService
    {
        Task<IReadOnlyList<JuridictionOption>> GetJuridictionsAsync(
            string? search,
            string lg = "nl",
            CancellationToken ct = default);
    }
}