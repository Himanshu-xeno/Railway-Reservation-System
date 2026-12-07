namespace Shared.Settings;

public class JwtSettings
{
    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "RailwayReservationSystem";
    public string Audience { get; set; } = "RailwayReservationSystemClients";
    public int ExpiryMinutes { get; set; } = 120;
}

public class ServiceAuthSettings
{
    public const string HeaderName = "X-Service-Key";
    public string ApiKey { get; set; } = string.Empty;
}
