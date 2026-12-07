using AuthService.DTOs;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Common;
using System.Security.Claims;

namespace AuthService.Controllers;

//This is a Webapi controller (automatic model validation, request data binding, Automatic status response for invalid model data)
[ApiController]
[Route("api/[controller]")] //AuthController -> /api/auth (define common URL prefix)
public class AuthController : ControllerBase //(provide methods for return responses)
{
    //Private variable storing service object.
    private readonly IAuthService _authService;

    //creates AuthService and injects it
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }


    /// <summary>
    /// Register a new user account.
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// 
    /// • Name:
    ///   - Required
    ///   - 2–100 characters
    ///   - Letters and spaces only
    /// 
    /// • Email:
    ///   - Required
    ///   - Valid email format
    ///   - Must be unique across the system
    /// 
    /// • Password:
    ///   - Required
    ///   - 8–50 characters
    ///   - Must contain at least one uppercase letter
    ///   - Must contain at least one lowercase letter
    ///   - Must contain at least one number
    ///   - Must contain at least one special character
    /// 
    /// • Phone:
    ///   - Optional
    ///   - If provided: exactly 10 digits starting with 6, 7, 8, or 9
    /// 
    /// • Role:
    ///   - Always assigned as 'User' during public registration
    ///   - Admin self-registration is rejected (400 Bad Request)
    /// 
    /// Business Rules:
    /// • Duplicate email is rejected with 409 Conflict.
    /// • Passwords are securely hashed with BCrypt before storage.
    /// </remarks>
    [HttpPost("register")] //: got to url post /api/auth/register
    [AllowAnonymous] //No JWT Token Required
    [ProducesResponseType(typeof(RegisterResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)    //recieve registration data from req. body
    {
        //service call 
        var response = await _authService.RegisterAsync(request);
        return StatusCode(StatusCodes.Status201Created, response);
    }

    /// <summary>
    /// Authenticate user credentials and return a signed JWT token.
    /// </summary>
    /// <remarks>
    /// Validation Rules:
    /// • Email: Required, valid email format
    /// • Password: Required
    /// 
    /// Business Rules:
    /// • If credentials are invalid, returns 401 Unauthorized.
    /// • Generated JWT token contains UserId, Email, and Role claims.
    /// </remarks>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    //IActionResult : HTTP responses
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var response = await _authService.LoginAsync(request);
        return Ok(response); //returns jwt token with status code
    }

    /// <summary>
    /// Get details of the currently authenticated user.
    /// </summary>
    /// <remarks>
    /// Authentication Rules:
    /// • Requires a valid Bearer JWT token in the Authorization header.
    /// • Extracts UserId and Role from token claims.
    /// </remarks>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    
    //Get info about current logged user
    public async Task<IActionResult> GetCurrentUser()
    {
        //read UserId from JWT token - bcoz a user coulf try to send another person ID and access profile
        //Fallback : If UserId claim is missing, look for: NameIdentifier instead.
        var userIdClaim = User.FindFirst("UserId")?.Value 
            ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
        {
            //bcoz token is broken
            return Unauthorized(new ErrorResponse(StatusCodes.Status401Unauthorized, "Invalid or missing user identity in token."));
        }

        //send UserId to Service
        var user = await _authService.GetCurrentUserAsync(userId);
        return Ok(user); //sends status code with user-info
    }
}
