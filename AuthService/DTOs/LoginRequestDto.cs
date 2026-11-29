using System.ComponentModel.DataAnnotations;

namespace AuthService.DTOs; //stores DTO (client<-->API)

//use for Login request
//Represents the JSON coming from frontend.
//ASP.Net convert JSON into LoginRequestDto obj (Model Binding)
public class LoginRequestDto
{
    /// <summary>
    /// Registered email address of user.
    /// Example: priya@example.com
    /// </summary>
    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// Account password.
    /// Example: Priya@123
    /// </summary>
    [Required(ErrorMessage = "Password is required")]
    public string Password { get; set; } = string.Empty;
}
