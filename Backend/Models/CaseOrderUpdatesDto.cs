namespace HVBA.Backend.Models
{
    public class CaseOrderUpdateDto
    {
        public string Registry {get; set;} = string.Empty;
        public string Chamber {get; set;} = string.Empty;
        public List<int> CaseIds {get; set;} = new();
    }
}