namespace HVBA.Backend.Models;

public record JuridictionOption(
    string Id,
    string JurNum,
    int Type,
    string JurAnnexe,
    string DisplayName, 
    string Canton,
    bool IsActive
    );