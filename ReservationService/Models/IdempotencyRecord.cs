using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ReservationService.Models;

//prevent duplicate bookings when a client retries the same request
[Table("IdempotencyRecords")]
public class IdempotencyRecord
{
    [Key]   //PK
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    //Unique request key for that user
    [Required]
    [MaxLength(100)]
    public string IdempotencyKey { get; set; } = string.Empty;

    //Hash of the requested data
    [Required]
    [MaxLength(64)]
    public string PayloadHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Processing"; // "Processing", "Completed"

    //nullable property
    public int? ReservationId { get; set; }

    //Nullable property
    public string? ResponseData { get; set; }

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}


//Idempotency : repeating same request with same key, same payload should not create another booking/charge
//If same key is reused with a different payload, service return HTTP 409 conflict