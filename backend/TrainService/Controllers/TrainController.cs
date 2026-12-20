using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Common;
using Shared.Constants;
using TrainService.DTOs;
using TrainService.Middleware;
using TrainService.Services;

namespace TrainService.Controllers;

[ApiController]
[Route("api/trains")]
public class TrainController : ControllerBase
{
    private readonly ITrainService _trainService;

    public TrainController(ITrainService trainService)
    {
        _trainService = trainService;
    }

    /// <summary>
    /// Get all trains
    /// </summary>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<TrainResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetAll()
    {
        var trains = await _trainService.GetAllTrainsAsync();
        return Ok(trains);
    }

    /// <summary>
    /// Search active trains by source station, destination station, and journey date.
    /// </summary>
    /// <remarks>
    /// Validation &amp; Business Rules:
    /// • Source Station: Required, non-empty.
    /// • Destination Station: Required, non-empty.
    /// • Source and Destination cannot be the same (e.g. searching with Source = "Delhi" and Destination = "Delhi" is rejected with 400 Bad Request).
    /// • Journey Date: Required, date format must be yyyy-MM-dd (e.g. 2026-12-01).
    /// • Returns only Active trains traveling on the specified date.
    /// </remarks>
    [HttpGet("search")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<TrainResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Search([FromQuery] string source, [FromQuery] string destination, [FromQuery] DateTime journeyDate)
    {
        var results = await _trainService.SearchTrainsAsync(source, destination, journeyDate);
        return Ok(results);
    }

    /// <summary>
    /// Get train details by train ID.
    /// </summary>
    [HttpGet("{id}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(TrainResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetById(int id)
    {
        var train = await _trainService.GetTrainByIdAsync(id);
        return Ok(train);
    }

    /// <summary>
    /// Check available seat inventory and current fare for a train.
    /// </summary>
    [HttpGet("{id}/availability")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(SeatAvailabilityResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> CheckAvailability(int id)
    {
        var availability = await _trainService.CheckSeatAvailabilityAsync(id);
        return Ok(availability);
    }

    /// <summary>
    /// Create a new train schedule (Admin only).
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// • Train Name: Required, 2-100 characters, letters, numbers, spaces only
    /// • Source Station: Required, 2-100 characters, letters and spaces only
    /// • Destination Station: Required, 2-100 characters, letters and spaces only
    /// • Journey Date: Required, today or future date only (Format: yyyy-MM-dd, e.g. 2026-12-01)
    /// • Departure Time: Required, valid time of day (HH:mm:ss, e.g. 06:00:00)
    /// • Arrival Time: Required, valid time of day (HH:mm:ss, e.g. 14:00:00)
    /// • Total Seats: Required, range 1 - 10000
    /// • Fare: Required, range 0.01 - 100000.00
    /// 
    /// Business Rules:
    /// • Source and Destination cannot be the same.
    /// • Departure Time and Arrival Time cannot be identical.
    /// • Journey Date cannot be in the past (Format: yyyy-MM-dd, e.g. 2026-12-01).
    /// • AvailableSeats is automatically initialized equal to TotalSeats.
    /// • Train is created with Status = 'Active'.
    /// </remarks>
    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(TrainResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Create([FromBody] CreateTrainRequestDto request)
    {
        var train = await _trainService.CreateTrainAsync(request);
        return StatusCode(StatusCodes.Status201Created, train);
    }

    /// <summary>
    /// Update existing train details, seat capacity, or fare (Admin only).
    /// </summary>
    /// <remarks>
    /// Validation &amp; Business Rules:
    /// • Source and Destination cannot be the same.
    /// • Journey Date format must be yyyy-MM-dd (e.g. 2026-12-01).
    /// • Available seats must be between 0 and TotalSeats.
    /// • Total seats and fare must be greater than zero.
    /// • Status must be 'Active' or 'Inactive'.
    /// </remarks>
    [HttpPut("{id}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(TrainResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTrainRequestDto request)
    {
        var updatedTrain = await _trainService.UpdateTrainAsync(id, request);
        return Ok(updatedTrain);
    }

    /// <summary>
    /// Soft-delete / deactivate a train (Admin only).
    /// </summary>
    /// <remarks>
    /// Business Rules:
    /// • Soft Delete is used: sets train status to 'Inactive'.
    /// • Deleted/inactive trains are immediately blocked from new bookings and search results.
    /// </remarks>
    [HttpDelete("{id}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Deactivate(int id)
    {
        await _trainService.DeactivateTrainAsync(id);
        return NoContent();
    }

    /// <summary>
    /// Reserve seats for a booking (Service-to-service authenticated via X-Service-Key)
    /// </summary>
    [HttpPost("reserve-seats")]
    [ServiceKeyAuth]
    [ProducesResponseType(typeof(ReserveSeatsResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> ReserveSeats([FromBody] ReserveSeatsRequestDto request)
    {
        var result = await _trainService.ReserveSeatsAsync(request);
        return Ok(result);
    }

    /// <summary>
    /// Release reserved seats upon cancellation or booking failure (Service-to-service authenticated via X-Service-Key)
    /// </summary>
    [HttpPost("release-seats")]
    [ServiceKeyAuth]
    [ProducesResponseType(typeof(ReleaseSeatsResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> ReleaseSeats([FromBody] ReleaseSeatsRequestDto request)
    {
        var result = await _trainService.ReleaseSeatsAsync(request);
        return Ok(result);
    }
}
