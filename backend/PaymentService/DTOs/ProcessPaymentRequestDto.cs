using System.ComponentModel.DataAnnotations;

namespace PaymentService.DTOs;

public class ProcessPaymentRequestDto
{
    /// <summary>
    /// ID of the reservation being paid for. Must exist in system.
    /// Example: 1
    /// </summary>
    [Required(ErrorMessage = "Reservation ID is required")]
    [Range(1, int.MaxValue, ErrorMessage = "Reservation ID must be a valid positive number.")]
    public int ReservationId { get; set; }

    /// <summary>
    /// Total payment amount. Must be greater than zero and match reservation fare.
    /// Example: 2150.00
    /// </summary>
    [Required(ErrorMessage = "Payment amount is required")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Amount must be greater than zero")]
    public decimal Amount { get; set; }
}
