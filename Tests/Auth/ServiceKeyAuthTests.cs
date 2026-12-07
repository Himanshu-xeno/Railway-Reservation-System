using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NUnit.Framework;
using Shared.Settings;
using TrainService.Middleware;

namespace Tests.Auth;

[TestFixture]
public class ServiceKeyAuthTests
{
    private static ActionExecutingContext CreateContext(string? providedKey, string configuredKey)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ServiceAuth:ApiKey"] = configuredKey
            })
            .Build();

        var services = new ServiceCollection()
            .AddSingleton<IConfiguration>(config)
            .BuildServiceProvider();

        var httpContext = new DefaultHttpContext { RequestServices = services };
        if (providedKey != null)
        {
            httpContext.Request.Headers[ServiceAuthSettings.HeaderName] = providedKey;
        }

        var actionContext = new ActionContext(httpContext, new RouteData(), new ActionDescriptor());
        return new ActionExecutingContext(
            actionContext,
            new List<IFilterMetadata>(),
            new Dictionary<string, object?>(),
            new object());
    }

    [Test]
    public async Task OnActionExecutionAsync_MissingServiceKey_ReturnsUnauthorized()
    {
        var filter = new ServiceKeyAuthAttribute();
        var context = CreateContext(null, "ExpectedSecretKey123");
        var nextCalled = false;

        await filter.OnActionExecutionAsync(context, () =>
        {
            nextCalled = true;
            return Task.FromResult(new ActionExecutedContext(context, new List<IFilterMetadata>(), new object()));
        });

        Assert.That(nextCalled, Is.False);
        Assert.That(context.Result, Is.InstanceOf<UnauthorizedObjectResult>());
    }

    [Test]
    public async Task OnActionExecutionAsync_ValidServiceKey_AllowsExecution()
    {
        var filter = new ServiceKeyAuthAttribute();
        var context = CreateContext("ExpectedSecretKey123", "ExpectedSecretKey123");
        var nextCalled = false;

        await filter.OnActionExecutionAsync(context, () =>
        {
            nextCalled = true;
            return Task.FromResult(new ActionExecutedContext(context, new List<IFilterMetadata>(), new object()));
        });

        Assert.That(nextCalled, Is.True);
        Assert.That(context.Result, Is.Null);
    }
}
