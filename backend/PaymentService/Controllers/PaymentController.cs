using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PaymentService.DTOs;
using PaymentService.Middleware;
using PaymentService.Services;
using Shared.Common;

namespace PaymentService.Controllers;

[ApiController]
[Route("api/payments")]
public class PaymentController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    /// <summary>
    /// Process a payment for a booking reservation.
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// • ReservationId: Required, positive integer
    /// • Amount: Required, must be greater than zero
    /// 
    /// Business Rules:
    /// • Reservation must exist in system.
    /// • Reservation cannot be paid twice (duplicate payment rejected with 409 Conflict).
    /// • Generates a unique transaction identifier (e.g. TXN...).
    /// • Creates a payment record with status 'Success'.
    /// </remarks>
    [HttpPost("process")]
    [ServiceKeyAuth]
    [ProducesResponseType(typeof(PaymentResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> ProcessPayment([FromBody] ProcessPaymentRequestDto request)
    {
        var result = await _paymentService.ProcessPaymentAsync(request);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    /// <summary>
    /// Process a refund for a cancelled reservation using path parameter.
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// • ReservationId: Required, positive integer
    /// • Amount: Required, must be greater than zero
    /// 
    /// Business Rules:
    /// • Original reservation must have a successful payment.
    /// • Refund cannot exceed original payment amount.
    /// • Duplicate refund for the same reservation is rejected with 409 Conflict.
    /// • Generates a unique refund transaction ID (e.g. REF...).
    /// </remarks>
    [HttpPost("{reservationId}/refund")]
    [ServiceKeyAuth]
    [ProducesResponseType(typeof(PaymentResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> RefundPayment(int reservationId, [FromBody] RefundPaymentRequestDto request)
    {
        var result = await _paymentService.RefundPaymentAsync(reservationId, request);
        return Ok(result);
    }

    /// <summary>
    /// Process a refund for a cancelled reservation using request body.
    /// </summary>
    /// <remarks>
    /// Validation &amp; Business Rules:
    /// • ReservationId &amp; Amount required and positive.
    /// • Validates against original payment and prevents duplicate refunds.
    /// </remarks>
    [HttpPost("refund")]
    [ServiceKeyAuth]
    [ProducesResponseType(typeof(PaymentResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Refund([FromBody] RefundRequestWithReservationDto request)
    {
        var result = await _paymentService.RefundPaymentAsync(request.ReservationId, new RefundPaymentRequestDto
        {
            Amount = request.Amount
        });
        return Ok(result);
    }

    /// <summary>
    /// Retrieve all payment and refund records for a given reservation ID.
    /// </summary>
    /// <remarks>
    /// • Returns list of transaction records with amount, type (Payment/Refund), date, and transactionId.
    /// </remarks>
    [HttpGet("{reservationId}")]
    [Authorize]
    [ProducesResponseType(typeof(IEnumerable<PaymentResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetByReservationId(int reservationId)
    {
        var result = await _paymentService.GetPaymentsByReservationIdAsync(reservationId);
        return Ok(result);
    }
}
