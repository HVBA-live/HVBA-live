using HVBA.Backend.Models;

namespace HVBA.Backend.Data
{
    public class CourtDataStore
    {
        // alle rechtbanken die de admin kan kiezen (rechtsgebied Antwerpen: provincies Antwerpen en Limburg)
        public List<CourtDto> AllCourts { get; set; } =
        [
            
        ];

        public bool IsHidden(string registry)
        {
            return AllCourts.Any(c => !c.IsActive && c.DisplayName == registry);
        }
    }
}