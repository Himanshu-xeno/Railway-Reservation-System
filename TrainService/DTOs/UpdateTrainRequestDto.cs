using System.ComponentModel.DataAnnotations;

namespace TrainService.DTOs;

public class UpdateTrainRequestDto
{
    /// <summary>
    /// Name of train.
    /// Letters, numbers, and spaces allowed (2-100 chars).
    /// Example: Mumbai Rajdhani Express
    /// </summary>
    [Required(ErrorMessage = "Train name is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Train name must be between 2 and 100 characters.")]
    [RegularExpression(@"^[A-Za-z0-9\s]{2,100}$", ErrorMessage = "Train name can only contain letters, numbers, and spaces.")]
    public string TrainName { get; set; } = string.Empty;

    /// <summary>
    /// Source origin station.
    /// Letters and spaces only (2-100 chars).
    /// Example: New Delhi
    /// </summary>
    [Required(ErrorMessage = "Source station is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Source station must be between 2 and 100 characters.")]
    [RegularExpression(@"^[A-Za-z\s]{2,100}$", ErrorMessage = "Source station can only contain letters and spaces.")]
    public string Source { get; set; } = string.Empty;

    /// <summary>
    /// Destination station.
    /// Letters and spaces only (2-100 chars). Must differ from source.
    /// Example: Mumbai Central
    /// </summary>
    [Required(ErrorMessage = "Destination station is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Destination station must be between 2 and 100 characters.")]
    [RegularExpression(@"^[A-Za-z\s]{2,100}$", ErrorMessage = "Destination station can only contain letters and spaces.")]
    public string Destination { get; set; } = string.Empty;

    /// <summary>
    /// Journey departure date (Format: yyyy-MM-dd).
    /// Example: 2026-12-01
    /// </summary>
    [Required(ErrorMessage = "Journey date is required")]
    public DateTime JourneyDate { get; set; }

    /// <summary>
    /// Scheduled departure time (HH:mm:ss).
    /// Example: 16:55:00
    /// </summary>
    [Required(ErrorMessage = "Departure time is required")]
    public TimeSpan DepartureTime { get; set; }

    /// <summary>
    /// Scheduled arrival time (HH:mm:ss).
    /// Example: 08:35:00
    /// </summary>
    [Required(ErrorMessage = "Arrival time is required")]
    public TimeSpan ArrivalTime { get; set; }

    /// <summary>
    /// Total seating capacity (1 - 10000).
    /// Example: 300
    /// </summary>
    [Required(ErrorMessage = "Total seats is required")]
    [Range(1, 10000, ErrorMessage = "Total seats must be between 1 and 10000.")]
    public int TotalSeats { get; set; }

    /// <summary>
    /// Available seating count (0 to TotalSeats).
    /// Example: 250
    /// </summary>
    [Required(ErrorMessage = "Available seats is required")]
    [Range(0, 10000, ErrorMessage = "Available seats cannot be negative.")]
    public int AvailableSeats { get; set; }

    /// <summary>
    /// Ticket base fare per passenger (0.01 - 100000.00).
    /// Example: 2150.00
    /// </summary>
    [Required(ErrorMessage = "Fare is required")]
    [Range(0.01, 100000.0, ErrorMessage = "Fare must be between 0.01 and 100000.00.")]
    public decimal Fare { get; set; }

    /// <summary>
    /// Train active status: 'Active' or 'Inactive'.
    /// Example: Active
    /// </summary>
    [Required(ErrorMessage = "Status is required")]
    [RegularExpression("^(Active|Inactive)$", ErrorMessage = "Status must be either 'Active' or 'Inactive'.")]
    public string Status { get; set; } = "Active";
}
