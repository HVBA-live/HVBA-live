using System.Text.Json.Serialization;

namespace HVBA.Backend.Models
{
    public class CaseDto
    {
        public int Id { get; set; }
        public string Date { get; set; } = string.Empty;              // "2026-11-24"
        public string Hour { get; set; } = string.Empty;              // "09:00"
        public string Chamber { get; set; } = string.Empty;           // "B4E3"
        public string CaseNumber { get; set; } = string.Empty;        // rolnummer
        public string DeterminationCode { get; set; } = string.Empty; // code van vaststelling
        public string Status { get; set; } = "Gepland";               // "Gepland", "Start binnenkort", "Bezig", "Afgehandeld"
        public string Registry {get; set;} = string.Empty;
        public bool IsPoliceConfirmed { get; set; }
        public string? LateReason { get; set; }
        public DateTime? LateReasonAt { get; set; }
        public string? LateReasonBy { get; set;}
        public int SortOrder {get; set;}
        public string? JudgeMessage { get; set; }
        public DateTime? JudgeMessageAt { get; set; }
        public string? JudgeMessageBy { get; set; }

        [JsonIgnore]
        public HashSet<string> SubscriberIds { get; set; } = new();
        [JsonIgnore]
        public Dictionary<string, string> SubscriberEmails { get; set; } = new();
        public int SubscriberCount => SubscriberIds.Count;
        public bool IsSubscribed { get; set; }
    }
}