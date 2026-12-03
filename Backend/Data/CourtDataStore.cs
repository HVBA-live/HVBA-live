using HVBA.Backend.Models;

namespace HVBA.Backend.Data
{
    public class CourtDataStore
    {
        // alle rechtbanken die de admin kan kiezen (rechtsgebied Antwerpen: provincies Antwerpen en Limburg)
        public List<CourtDto> AllCourts { get; } =
        [
            new() { Id = "210100-010000", JurNum = "210100", JurAnnexe = "010000", Type = 75, Canton = "000", DisplayName = "Hof van Beroep - Burgerlijke Griffie - Antwerpen", IsActive = true },
            new() { Id = "210100-020100", JurNum = "210100", JurAnnexe = "020100", Type = 76, Canton = "000", DisplayName = "Hof van Beroep - Correctionele Griffie - Antwerpen", IsActive = true },
            new() { Id = "220101-010000", JurNum = "220101", JurAnnexe = "010000", Type = 21, Canton = "201", DisplayName = "Arbeidshof - Antwerpen", IsActive = true },
            new() { Id = "220102-010000", JurNum = "220102", JurAnnexe = "010000", Type = 21, Canton = "204", DisplayName = "Arbeidshof - Hasselt", IsActive = true },
            new() { Id = "230101-010000", JurNum = "230101", JurAnnexe = "010000", Type = 27, Canton = "201", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Antwerpen", IsActive = true },
            new() { Id = "230102-010000", JurNum = "230102", JurAnnexe = "010000", Type = 27, Canton = "202", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Mechelen", IsActive = true },
            new() { Id = "230103-010000", JurNum = "230103", JurAnnexe = "010000", Type = 27, Canton = "203", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Turnhout", IsActive = true },
            new() { Id = "230101-020100", JurNum = "230101", JurAnnexe = "020100", Type = 28, Canton = "201", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Antwerpen", IsActive = true },
            new() { Id = "230102-020100", JurNum = "230102", JurAnnexe = "020100", Type = 28, Canton = "202", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Mechelen", IsActive = true },
            new() { Id = "230103-020100", JurNum = "230103", JurAnnexe = "020100", Type = 28, Canton = "203", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Turnhout", IsActive = true },
            new() { Id = "240101-010000", JurNum = "240101", JurAnnexe = "010000", Type = 33, Canton = "201", DisplayName = "Arbeidsrechtbank - Antwerpen", IsActive = true },
            new() { Id = "240102-010000", JurNum = "240102", JurAnnexe = "010000", Type = 33, Canton = "202", DisplayName = "Arbeidsrechtbank - Mechelen", IsActive = true },
            new() { Id = "240103-010000", JurNum = "240103", JurAnnexe = "010000", Type = 33, Canton = "203", DisplayName = "Arbeidsrechtbank - Turnhout", IsActive = true },
            new() { Id = "240104-010000", JurNum = "240104", JurAnnexe = "010000", Type = 33, Canton = "204", DisplayName = "Arbeidsrechtbank - Hasselt", IsActive = true },
            new() { Id = "240105-010000", JurNum = "240105", JurAnnexe = "010000", Type = 33, Canton = "205", DisplayName = "Arbeidsrechtbank - Tongeren-Borgloon", IsActive = true },
            new() { Id = "230201-010000", JurNum = "230201", JurAnnexe = "010000", Type = 27, Canton = "204", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Hasselt", IsActive = true },
            new() { Id = "230202-010000", JurNum = "230202", JurAnnexe = "010000", Type = 27, Canton = "205", DisplayName = "Rechtbank van Eerste Aanleg - Secties Burgerlijk en Familie - Tongeren-Borgloon", IsActive = true },
            new() { Id = "230201-020100", JurNum = "230201", JurAnnexe = "020100", Type = 28, Canton = "204", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Hasselt", IsActive = true },
            new() { Id = "230202-020100", JurNum = "230202", JurAnnexe = "020100", Type = 28, Canton = "205", DisplayName = "Rechtbank van Eerste Aanleg - Strafsectie - Tongeren-Borgloon", IsActive = true }
        ];

        public bool IsHidden(string registry)
        {
            return AllCourts.Any(c => !c.IsActive && c.DisplayName == registry);
        }
    }
}