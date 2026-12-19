using System.Text.Json;

namespace Visose.Api.Contact;

// The repository form definition supplies the rendered form and API constraints.
public record ContactField(
    string Name,
    string Label,
    string Type,
    bool Required,
    int? MaxLength = null,
    Dictionary<string, string?>? Options = null,
    string? Error = null);

public record ContactContract(int MaxBodyBytes, ContactField[] Form, string TooLong)
{
    static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        AllowDuplicateProperties = false,
        RespectRequiredConstructorParameters = true,
        RespectNullableAnnotations = true,
    };

    public static ContactContract Current { get; } = Load();

    static ContactContract Load()
    {
        using var stream = typeof(ContactContract).Assembly.GetManifestResourceStream("Visose.ContactForm.json")
            ?? throw new InvalidDataException("The contact form definition is missing.");
        var definition = JsonSerializer.Deserialize<ContactContract>(stream, JsonOptions)
            ?? throw new InvalidDataException("The contact contract is missing.");

        // The web build validates the form definition. Require the fields used for delivery even when built alone.
        var fields = definition.Form.ToDictionary(field => field.Name, StringComparer.Ordinal);

        if (definition.MaxBodyBytes <= 0 ||
            fields.GetValueOrDefault("name") is not { Required: true, Type: "text" } ||
            fields.GetValueOrDefault("email") is not { Required: true, Type: "email" } ||
            fields.GetValueOrDefault("message") is not { Required: true, Type: "textarea" } ||
            fields.GetValueOrDefault("area") is not { Type: "select" } ||
            definition.Form.Any(field => field.Type == "select" ? field.Options is not { Count: > 0 } : field.MaxLength is not > 0))
        {
            throw new InvalidDataException("Invalid contact contract.");
        }

        return definition;
    }
}
