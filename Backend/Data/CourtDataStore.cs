using HVBA.Backend.Models;

namespace HVBA.Backend.Data
{
    public class CourtDataStore
    {
        // alle rechtbanken die de admin kan kiezen (rechtsgebied Antwerpen: provincies Antwerpen en Limburg)
        public List<CourtDto> AllCourts { get; set; } =
        [
            
        ];

        public bool ShouldCrawl(string courtId)
        {
            return AllCourts.Any(c => c.Id == courtId && c.IsActive && c.DataSource == "crawl");
        }

        public bool IsHidden(string registry)
        {
            return AllCourts.Any(c => !c.IsActive && c.DisplayName == registry);
        }
    }
}