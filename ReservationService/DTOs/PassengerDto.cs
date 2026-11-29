using System.ComponentModel.DataAnnotations;

namespace ReservationService.DTOs;

public class PassengerDto
{
    /// <summary>
    /// Full name of the passenger.
    /// Letters and spaces only (2-100 characters).
    /// Example: Amit Kumar
    /// </summary>
    [Required(ErrorMessage = "Passenger name is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Passenger name must be between 2 and 100 characters.")]
    [RegularExpression(@"^[A-Za-z\s]{2,100}$", ErrorMessage = "Passenger name can only contain letters and spaces.")]
    public string PassengerName { get; set; } = string.Empty;

    /// <summary>
    /// Age of passenger (1 to 120).
    /// Example: 28
    /// </summary>
    [Required(ErrorMessage = "Age is required")]
    [Range(1, 120, ErrorMessage = "Age must be between 1 and 120")]
    public int Age { get; set; }

    /// <summary>
    /// Gender of passenger: 'Male', 'Female', or 'Other'.
    /// Example: Male
    /// </summary>
    [Required(ErrorMessage = "Gender is required")]
    [RegularExpression("^(Male|Female|Other)$", ErrorMessage = "Gender must be Male, Female, or Other")]
    public string Gender { get; set; } = string.Empty;
}
