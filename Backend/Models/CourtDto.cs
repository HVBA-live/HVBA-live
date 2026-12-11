namespace HVBA.Backend.Models
{
    public class CourtDto
    {
        public string Id { get; set; } = string.Empty;          // "210100-010000" (jur_num-jur_annexe)
        public string JurNum { get; set; } = string.Empty;      // 210100
        public string JurAnnexe { get; set; } = string.Empty;   // 010000
        public int Type { get; set; }                           // type_juridiction, bv. 75
        public string Canton { get; set; } = string.Empty;      // afdeling, bv. 000 of 201
        public string DisplayName { get; set; } = string.Empty; // naam in de filter
        public bool IsActive { get; set; }
        public int CaseCount { get; set; }  
        public string DataSource { get; set; } = "crawl";

    }
}