using HVBA.Backend.Models;

namespace HVBA.Backend.Data
{
    public class CourtDataStore
    {
        // de rechtbanken die opgehaald worden (later beheerd via het admin-paneel)
        public List<CourtDto> ActiveCourts { get; } =
        [
            new() { Id = "210100-010000", JurNum = "210100", JurAnnexe = "010000", Type = 75, Canton = "000", DisplayName = "Hof van Beroep - Burgerlijke Griffie - Antwerpen", IsActive = true },
            new() { Id = "210100-020100", JurNum = "210100", JurAnnexe = "020100", Type = 76, Canton = "000", DisplayName = "Hof van Beroep - Correctionele Griffie - Antwerpen", IsActive = true },
            new() { Id = "220101-010000", JurNum = "220101", JurAnnexe = "010000", Type = 21, Canton = "201", DisplayName = "Arbeidshof - Antwerpen", IsActive = true },
            new() { Id = "230101-010000", JurNum = "230101", JurAnnexe = "010000", Type = 27, Canton = "201", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Antwerpen", IsActive = true },
            new() { Id = "230101-020100", JurNum = "230101", JurAnnexe = "020100", Type = 28, Canton = "201", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Antwerpen", IsActive = true },
            new() { Id = "240101-010000", JurNum = "240101", JurAnnexe = "010000", Type = 33, Canton = "201", DisplayName = "Arbeidsrechtbank - Antwerpen", IsActive = true }
        ];
    }
}