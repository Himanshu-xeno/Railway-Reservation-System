using System.ComponentModel.DataAnnotations;

namespace PaymentService.DTOs;

public class RefundPaymentRequestDto
{
    /// <summary>
    /// Amount to be refunded. Must be positive and cannot exceed original paid amount.
    /// Example: 1935.00
    /// </summary>
    [Required(ErrorMessage = "Refund amount is required")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Refund amount must be greater than zero")]
    public decimal Amount { get; set; }
}
