using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs;

public class RegisterRequestDto
{
    /// <summary>
    /// Full name of user.
    /// Only letters and spaces allowed.
    /// Length: 2-100 characters.
    /// Example: Himanshu Tiwari
    /// </summary>
    [Required(ErrorMessage = "Name is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Name can contain only letters and spaces and must be between 2 and 100 characters.")]
    [RegularExpression(@"^[A-Za-z\s]{2,100}$", ErrorMessage = "Name can contain only letters and spaces and must be between 2 and 100 characters.")]
    public string Name { get; set; } = string.Empty;

    /// <summary>
    /// User email address.
    /// Must be a valid email format and unique in system.
    /// Example: himanshu@example.com
    /// </summary>
    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// User password.
    /// Minimum 8 characters (8-50).
    /// Must contain uppercase, lowercase, number, and special character.
    /// Example: Password@123
    /// </summary>
    [Required(ErrorMessage = "Password is required")]
    [StringLength(50, MinimumLength = 8, ErrorMessage = "Password must be between 8 and 50 characters.")]
    [RegularExpression(
        @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_+=\[{\]};:<>|./~,-]).{8,50}$",
        ErrorMessage = "Password must contain at least one uppercase letter, one lowercase letter, one number, one special character and be at least 8 characters long."
    )]
    public string Password { get; set; } = string.Empty;

    /// <summary>
    /// Phone number.
    /// Optional. If provided, must contain exactly 10 digits starting with 6, 7, 8, or 9.
    /// Example: 9876543210
    /// </summary>
    [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Phone number must be exactly 10 digits and start with 6, 7, 8 or 9.")]
    public string? Phone { get; set; }

    /// <summary>
    /// User role in system.
    /// Public registration always assigns 'User'. Admin self-registration is not allowed.
    /// Example: User
    /// </summary>
    [RegularExpression("^User$", ErrorMessage = "Public registration only allows the 'User' role. Admin self-registration is not permitted.")]
    public string? Role { get; set; } = "User";
}
