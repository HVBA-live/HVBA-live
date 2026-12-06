using System.Text.Json.Serialization;
namespace HVBA.Backend.Models
{
    public sealed record RawJuridictionItem(
    [property: JsonPropertyName("id")] string? Id,
    [property: JsonPropertyName("type_juridiction")] string? TypeJuridiction,
    [property: JsonPropertyName("canton")] string? Canton,
    [property: JsonPropertyName("division")] string? Division,
    [property: JsonPropertyName("message")] string? Message
);
}