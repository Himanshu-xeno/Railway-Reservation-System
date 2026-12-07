using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReservationService.DTOs;
using ReservationService.Services;
using Shared.Common;
using Shared.Constants;
using Shared.Exceptions;
using System.Security.Claims;

namespace ReservationService.Controllers;

[ApiController]
[Route("api/reservations")]
[Authorize]
public class ReservationController : ControllerBase
{
    private readonly IReservationService _reservationService;

    public ReservationController(IReservationService reservationService)
    {
        _reservationService = reservationService;
    }

    // ─── Helpers ────────────────────────────────────────────────────────────────

    private int GetCurrentUserId()
    {
        //read User Id from JWT claims
        var value = User.FindFirst("UserId")?.Value ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        //Converts claim value into integer
        return int.TryParse(value, out var id) ? id : 0;
    }

    //Get the user's role from claims
    private string GetCurrentUserRole()
        => User.FindFirst(ClaimTypes.Role)?.Value ?? User.FindFirst("Role")?.Value ?? string.Empty;

    // ─── Endpoints ───────────────────────────────────────────────────────────────

    /// <summary>
    /// Estimate total fare before booking
    /// </summary>
    [HttpPost("fare-estimate")]
    [ProducesResponseType(typeof(FareEstimateResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> EstimateFare([FromBody] FareEstimateRequestDto request)
    {
        var estimate = await _reservationService.EstimateFareAsync(request);
        return Ok(estimate);
    }

    /// <summary>
    /// Book train tickets for 1 to 6 passengers.
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// • TrainId: Required, valid positive integer
    /// • Passengers: Required, between 1 and 6 passengers
    /// • Passenger Name: Required, 2-100 characters, letters and spaces only
    /// • Age: Required, 1-120
    /// • Gender: Required ('Male', 'Female', or 'Other')
    /// 
    /// Business Rules:
    /// • Train must exist and be Active.
    /// • Journey date must be yyyy-MM-dd (e.g. 2026-12-01) and cannot be in the past.
    /// • Sufficient seats must be available in TrainService (prevents overbooking).
    /// • Same user cannot book the same train for the same date more than once.
    /// • Idempotency-Key header is REQUIRED (400 Bad Request if missing or empty). Simple manual keys like 'booking-001' are accepted.
    /// • Same key + same payload returns the stored booking without creating a duplicate; same key + different payload returns 409 Conflict.
    /// • Upon successful payment simulation, booking status becomes 'Confirmed' and unique PNR is issued.
    /// </remarks>
    [HttpPost]
    //Used for Swagger documentation
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> BookTicket(
        [FromBody] BookTicketRequestDto request,
        [FromHeader(Name = "Idempotency-Key")] string? idempotencyKey = null)
    {
        if (string.IsNullOrWhiteSpace(idempotencyKey))
        {
            throw new BadRequestException("Idempotency-Key header is required.");
        }

        var userId = GetCurrentUserId();
        var booking = await _reservationService.BookTicketAsync(userId, idempotencyKey.Trim(), request);
        return StatusCode(StatusCodes.Status201Created, booking);
    }

    /// <summary>
    /// Get a booking by its reservation ID.
    /// </summary>
    /// <remarks>
    /// Authorization Rules:
    /// • Regular users can only access their own bookings.
    /// • Admins can view any booking.
    /// </remarks>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetById(int id)
    {
        var userId = GetCurrentUserId();
        var role   = GetCurrentUserRole();
        var booking = await _reservationService.GetBookingByIdAsync(id, userId, role);
        return Ok(booking);
    }

    /// <summary>
    /// Look up a booking by its unique PNR number (e.g., PNR2026120001).
    /// </summary>
    /// <remarks>
    /// Authorization Rules:
    /// • Regular users can only view their own PNR.
    /// • Admins can view any PNR.
    /// </remarks>
    [HttpGet("pnr/{pnr}")]
    [ProducesResponseType(typeof(BookingResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetByPnr(string pnr)
    {
        var userId = GetCurrentUserId();
        var role   = GetCurrentUserRole();
        var booking = await _reservationService.GetBookingByPnrAsync(pnr, userId, role);
        return Ok(booking);
    }

    /// <summary>
    /// Get the booking history of the currently authenticated user.
    /// </summary>
    /// <remarks>
    /// • Returns only bookings belonging to the logged-in user identified by token.
    /// </remarks>
    [HttpGet("history")]
    [ProducesResponseType(typeof(IEnumerable<BookingResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetHistory()
    {
        var userId = GetCurrentUserId();
        var history = await _reservationService.GetBookingHistoryAsync(userId);
        return Ok(history);
    }

    /// <summary>
    /// View all bookings across all users (Admin only).
    /// </summary>
    [HttpGet]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(IEnumerable<BookingResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetAll()
    {
        var bookings = await _reservationService.GetAllBookingsAsync();
        return Ok(bookings);
    }

    /// <summary>
    /// Cancel a confirmed booking and initiate refund processing.
    /// </summary>
    /// <remarks>
    /// Business Rules:
    /// • Only the booking owner can cancel their reservation.
    /// • Only bookings with status 'Confirmed' can be cancelled.
    /// • Journey date must be in the future (cannot cancel past or same-day journey).
    /// • Automatically releases seats back to the train inventory.
    /// • Processes a 90% refund (10% cancellation fee deducted).
    /// • Duplicate cancellation returns 409 Conflict.
    /// </remarks>
    [HttpPost("{id}/cancel")]
    [ProducesResponseType(typeof(CancelReservationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = GetCurrentUserId();
        var result = await _reservationService.CancelBookingAsync(id, userId);
        return Ok(result);
    }
}
