using HVBA.Backend.Models;

namespace HVBA.Backend.Services
{
    public interface IJusticeScheduleService
    {
        Task<List<CaseDto>> GetCasesForDateAsync(DateTime date);
    }
}