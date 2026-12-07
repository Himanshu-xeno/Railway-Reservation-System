using System.ComponentModel.DataAnnotations;

namespace ReservationService.DTOs;


//Using when a user books tickets
public class BookTicketRequestDto
{
    /// <summary>
    /// ID of the train to book tickets for.
    /// Example: 1
    /// </summary>
    [Required(ErrorMessage = "Train ID is required")]
    [Range(1, int.MaxValue, ErrorMessage = "Train ID must be a valid positive number.")]
    public int TrainId { get; set; }

    /// <summary>
    /// List of passengers (Minimum 1, Maximum 6).
    /// </summary>
    [Required(ErrorMessage = "At least one passenger is required")]
    [MinLength(1, ErrorMessage = "At least one passenger is required")]
    [MaxLength(6, ErrorMessage = "A maximum of 6 passengers can be booked per reservation")]
    public List<PassengerDto> Passengers { get; set; } = new();
}
