using System.Net;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Visose.Api.Contact;

namespace Visose.Api;

static class ReviewHost
{
    public static async Task Run()
    {
        var builder = WebApplication.CreateSlimBuilder(new WebApplicationOptions
        {
            Args = [],
            EnvironmentName = Environments.Development,
        });

        // Ignore environment/appsettings endpoints: this host can only listen on loopback.
        builder.Configuration.Sources.Clear();
        _ = builder.WebHost.ConfigureKestrel(server =>
        {
            _ = server.Configure(new ConfigurationBuilder().Build());
            server.Listen(IPAddress.Loopback, 7071);
            server.Limits.MaxRequestBodySize = ContactContract.Current.MaxBodyBytes;
        });

        _ = builder.Logging.ClearProviders();

        var app = builder.Build();
        _ = app.MapPost("/api/contact", async (HttpContext context) =>
        {
            var request = context.Request;
            var result = await ContactSubmission.Submit(request.Body, request.ContentType, request.ContentLength,
                context.RequestAborted);

            context.Response.Headers.CacheControl = "no-store";
            return Results.Json(result, statusCode: (int)result.Status);
        });

        await app.RunAsync();
    }
}
