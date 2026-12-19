using System.Globalization;
using System.Net;
using System.Net.Mail;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Visose.Api.Contact;

public record ContactResult([property: JsonIgnore] HttpStatusCode Status, bool Simulated = false)
{
    public bool Ok => Status == HttpStatusCode.Accepted;
    public Dictionary<string, string> FieldErrors { get; init; } = [];
}

// Both hosts share validation. The loopback host supplies no delivery callback.
public static class ContactSubmission
{
    static readonly JsonSerializerOptions JsonOptions = new() { AllowDuplicateProperties = false };

    public static async Task<ContactResult> Submit(
        Stream body, string? contentType, long? contentLength, CancellationToken cancellationToken,
        Func<IReadOnlyDictionary<string, string>, CancellationToken, Task>? deliver = null)
    {
        var simulated = deliver is null;
        var contract = ContactContract.Current;

        if (contentLength > contract.MaxBodyBytes)
            return new(HttpStatusCode.RequestEntityTooLarge, simulated);

        if (!string.Equals(contentType?.Split(';', 2)[0].Trim(), "application/json", StringComparison.OrdinalIgnoreCase))
            return new(HttpStatusCode.UnsupportedMediaType, simulated);

        var bytes = new byte[contract.MaxBodyBytes + 1];
        var length = await body.ReadAtLeastAsync(bytes, bytes.Length, false, cancellationToken);

        if (length > contract.MaxBodyBytes)
            return new(HttpStatusCode.RequestEntityTooLarge, simulated);

        Dictionary<string, string>? fields;
        try
        {
            fields = JsonSerializer.Deserialize<Dictionary<string, string>>(bytes.AsSpan(0, length), JsonOptions);
        }
        catch (JsonException)
        {
            return new(HttpStatusCode.BadRequest, simulated);
        }

        if (fields is null || fields.Values.Any(value => value is null) ||
            fields.Keys.Except(contract.Form.Select(field => field.Name)).Any())
        {
            return new(HttpStatusCode.BadRequest, simulated);
        }

        foreach (var (name, value) in fields)
            fields[name] = value.Trim();

        Dictionary<string, string> errors = [];
        foreach (var field in contract.Form)
        {
            var value = fields.GetValueOrDefault(field.Name, "");

            if (field.MaxLength is { } limit && value.Length > limit)
            {
                errors[field.Name] = contract.TooLong.Replace("{maxLength}", limit.ToString(CultureInfo.InvariantCulture), StringComparison.Ordinal);
            }
            else if (value.Length == 0 ? field.Required : !IsValid(field, value))
            {
                errors[field.Name] = field.Error!;
            }
        }

        if (errors.Count > 0)
            return new(HttpStatusCode.BadRequest, simulated) { FieldErrors = errors };

        if (deliver is not null)
            await deliver(fields, cancellationToken);

        return new(HttpStatusCode.Accepted, simulated);
    }

    static bool IsValid(ContactField field, string value) => field.Type switch
    {
        "email" => MailAddress.TryCreate(value, out var email) && email.Address == value && !value.Any(char.IsWhiteSpace),
        "select" => field.Options!.ContainsKey(value),
        _ => true,
    };
}
