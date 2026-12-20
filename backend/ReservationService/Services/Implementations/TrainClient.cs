using Shared.Common;
using Shared.Exceptions;
using System.Net.Http.Json;

namespace ReservationService.Services;

public class TrainClient : ITrainClient
{
    private readonly HttpClient _httpClient;

    public TrainClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    private static async Task<string> ReadErrorMessageAsync(HttpResponseMessage response, string fallback)
    {
        try
        {
            var error = await response.Content.ReadFromJsonAsync<ErrorResponse>();
            if (!string.IsNullOrWhiteSpace(error?.Message))
            {
                return error.Message;
            }
        }
        catch
        {
            // Fallback to default message if response body is not an ErrorResponse
        }
        return fallback;
    }

    public async Task<TrainInfoDto> GetTrainByIdAsync(int trainId)
    {
        var response = await _httpClient.GetAsync($"/api/trains/{trainId}");
        if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            var msg = await ReadErrorMessageAsync(response, $"Train with ID {trainId} not found.");
            throw new NotFoundException(msg);
        }

        if (response.StatusCode == System.Net.HttpStatusCode.BadRequest)
        {
            var msg = await ReadErrorMessageAsync(response, "Invalid train lookup request.");
            throw new BadRequestException(msg);
        }

        if (!response.IsSuccessStatusCode)
        {
            var msg = await ReadErrorMessageAsync(response, "Failed to retrieve train information from TrainService.");
            throw new BadRequestException(msg);
        }

        var train = await response.Content.ReadFromJsonAsync<TrainInfoDto>();
        if (train == null)
        {
            throw new NotFoundException($"Train with ID {trainId} not found.");
        }

        return train;
    }

    public async Task<bool> ReserveSeatsAsync(int trainId, int seatCount)
    {
        var response = await _httpClient.PostAsJsonAsync("/api/trains/reserve-seats", new
        {
            TrainId = trainId,
            SeatCount = seatCount
        });

        if (response.StatusCode == System.Net.HttpStatusCode.Conflict)
        {
            var msg = await ReadErrorMessageAsync(response, "Seats unavailable for the requested train.");
            throw new ConflictException(msg);
        }

        if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            var msg = await ReadErrorMessageAsync(response, $"Train with ID {trainId} not found.");
            throw new NotFoundException(msg);
        }

        if (response.StatusCode == System.Net.HttpStatusCode.BadRequest)
        {
            var msg = await ReadErrorMessageAsync(response, "Invalid seat reservation request.");
            throw new BadRequestException(msg);
        }

        if (!response.IsSuccessStatusCode)
        {
            var msg = await ReadErrorMessageAsync(response, "Seat reservation failed in TrainService.");
            throw new ConflictException(msg);
        }

        return true;
    }

    public async Task<bool> ReleaseSeatsAsync(int trainId, int seatCount)
    {
        var response = await _httpClient.PostAsJsonAsync("/api/trains/release-seats", new
        {
            TrainId = trainId,
            SeatCount = seatCount
        });

        return response.IsSuccessStatusCode;
    }
}
