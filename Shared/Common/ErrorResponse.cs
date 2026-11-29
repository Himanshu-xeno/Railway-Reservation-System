namespace Shared.Common;

/// <summary>
/// Standardized error response returned for all client, validation, and server errors.
/// </summary>
public class ErrorResponse
{
    /// <summary>
    /// HTTP status code matching the response header (e.g. 400, 401, 403, 404, 409, 500).
    /// </summary>
    public int StatusCode { get; set; }

    /// <summary>
    /// Human-readable explanation of the validation or business rule failure.
    /// </summary>
    public string Message { get; set; } = string.Empty;

    /// <summary>
    /// UTC timestamp when the error occurred.
    /// </summary>
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    public ErrorResponse() { }

    public ErrorResponse(int statusCode, string message)
    {
        StatusCode = statusCode;
        Message = message;
        Timestamp = DateTime.UtcNow;
    }
}
