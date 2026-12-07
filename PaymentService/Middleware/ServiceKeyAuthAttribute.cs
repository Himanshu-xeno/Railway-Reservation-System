using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Shared.Common;
using Shared.Settings;
using System.Security.Cryptography;
using System.Text;

namespace PaymentService.Middleware;

/// <summary>
/// Validates the shared X-Service-Key header for service-to-service endpoints.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class ServiceKeyAuthAttribute : Attribute, IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var config = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
        var expectedKey = config["ServiceAuth:ApiKey"];

        if (string.IsNullOrWhiteSpace(expectedKey) ||
            !context.HttpContext.Request.Headers.TryGetValue(ServiceAuthSettings.HeaderName, out var providedKey) ||
            !CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(expectedKey),
                Encoding.UTF8.GetBytes(providedKey.ToString())))
        {
            context.Result = new UnauthorizedObjectResult(
                new ErrorResponse(StatusCodes.Status401Unauthorized, "Unauthorized service-to-service request."));
            return;
        }

        await next();
    }
}
