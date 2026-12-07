using Shared.Common;
using Shared.Exceptions;
using System.Net;
using System.Text.Json;

namespace ReservationService.Middleware;

public class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred in ReservationService: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, message) = exception switch
        {
            BadRequestException badRequest   => (HttpStatusCode.BadRequest, badRequest.Message),
            UnauthorizedException unauthorized => (HttpStatusCode.Unauthorized, unauthorized.Message),
            ForbiddenException forbidden      => (HttpStatusCode.Forbidden, forbidden.Message),
            NotFoundException notFound        => (HttpStatusCode.NotFound, notFound.Message),
            ConflictException conflict        => (HttpStatusCode.Conflict, conflict.Message),
            // Handles EF Core concurrency exceptions gracefully
            Microsoft.EntityFrameworkCore.DbUpdateConcurrencyException => (HttpStatusCode.Conflict, "A concurrency conflict occurred. The reservation was modified by another operation. Please retry."),
            HttpRequestException              => (HttpStatusCode.ServiceUnavailable, "A downstream service is currently unavailable. Please try again later."),
            _                                 => (HttpStatusCode.InternalServerError, "An unexpected error occurred. Please try again later.")
        };

        context.Response.StatusCode = (int)statusCode;

        var response = new ErrorResponse((int)statusCode, message);
        var json = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }
}
