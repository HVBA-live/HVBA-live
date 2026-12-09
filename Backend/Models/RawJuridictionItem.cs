using System.Text.Json.Serialization;
namespace HVBA.Backend.Models
{
    public sealed record RawJuridictionItem(
    [property: JsonPropertyName("id")] string? Id,
    [property: JsonPropertyName("type_juridiction")] string? TypeJuridiction,
    [property: JsonPropertyName("division_id")] string? Canton,
    [property:JsonPropertyName("canton")] string? Stad,
    [property: JsonPropertyName("division")] string? Division,
    [property: JsonPropertyName("message")] string? Message,
    [property:JsonPropertyName("jur_num")] string? JurNum,
    [property:JsonPropertyName("jur_annexe")] string? JurAnnexe,
    [property:JsonPropertyName("type_juridiction_id")] int? Type
);
}