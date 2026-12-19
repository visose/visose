using System.Net;
using System.Text;
using System.Text.Json;
using Xunit;
using Visose.Api.Contact;

namespace Visose.Api.Tests;

public class ContactSubmissionTests
{
    static ContactField Field(string name) => ContactContract.Current.Form.Single(field => field.Name == name);

    [Fact]
    public async Task AcceptsValidInputAsSimulation()
    {
        var result = await Submit(JsonSerializer.Serialize(new
        {
            name = "Example Buyer",
            email = "buyer@example.com",
            budget = "EUR 20,000-30,000",
            message = new string('界', Field("message").MaxLength!.Value),
        }));

        Assert.Equal(HttpStatusCode.Accepted, result.Status);
        Assert.True(result.Ok);
        Assert.True(result.Simulated);
        Assert.Empty(result.FieldErrors);
    }

    [Fact]
    public async Task ReportsInvalidFieldsWithoutSending()
    {
        var fields = new
        {
            name = " ",
            email = "not an email",
            message = new string('a', Field("message").MaxLength!.Value + 1),
            area = "unknown option",
            budget = new string('b', Field("budget").MaxLength!.Value + 1),
        };

        using MemoryStream body = new(Encoding.UTF8.GetBytes(JsonSerializer.Serialize(fields)));
        var result = await ContactSubmission.Submit(body, "application/json", null, CancellationToken.None,
            deliver: (_, _) => throw new InvalidOperationException("Invalid input must not reach delivery."));

        Assert.Equal(HttpStatusCode.BadRequest, result.Status);
        Assert.False(result.Ok);
        Assert.False(result.Simulated);
        Assert.Equal(["area", "budget", "email", "message", "name"], result.FieldErrors.Keys.Order());
        foreach (var field in new[] { "name", "email", "area" })
            Assert.Equal(Field(field).Error, result.FieldErrors[field]);
    }

    [Theory]
    [InlineData("\"budget\": 7")]
    [InlineData("\"budget\": null")]
    [InlineData("\"unexpected\": \"field\"")]
    [InlineData("\"name\": \"Duplicate\"")]
    public async Task RejectsInvalidJsonFields(string extraField)
    {
        var result = await Submit($$"""
            {"name":"Buyer","email":"buyer@example.com","message":"Example",{{extraField}}}
            """);

        Assert.Equal(HttpStatusCode.BadRequest, result.Status);
        Assert.True(result.Simulated);
        Assert.Empty(result.FieldErrors);
    }

    [Fact]
    public async Task RejectsOversizedBodyWithoutContentLength()
    {
        var result = await Submit(new(' ', ContactContract.Current.MaxBodyBytes + 1));
        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, result.Status);
    }

    static async Task<ContactResult> Submit(string json)
    {
        using MemoryStream body = new(Encoding.UTF8.GetBytes(json));
        return await ContactSubmission.Submit(body, "application/json", null, CancellationToken.None);
    }
}
