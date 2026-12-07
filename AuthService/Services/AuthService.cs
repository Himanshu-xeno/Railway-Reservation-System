using AuthService.Data;
using AuthService.DTOs;
using AuthService.Models;
using AuthService.Repositories;
using Microsoft.Extensions.Options; //reading config from appsettings.json 
using Microsoft.IdentityModel.Tokens;   //Jwt token generation
using Shared.Constants;
using Shared.Exceptions;
using Shared.Settings;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;   //add claims
using System.Text;  //Converting string secret key to bytes
using System.Text.RegularExpressions;

namespace AuthService.Services;

public class AuthService : IAuthService
{
    //stores repository object : use for db ops
    private readonly IUserRepository _userRepository;
    //stores jwt config(settings)
    private readonly JwtSettings _jwtSettings;



    //DI provides us userRepo & JwtSettings automatic
    public AuthService(
        IUserRepository userRepository,
        IOptions<JwtSettings> jwtOptions)
    {
        //store repo in field
        _userRepository = userRepository;
        //extract value from appSettings
        _jwtSettings = jwtOptions.Value;
    }


    //1.Create new user(registration)
    public async Task<RegisterResponseDto> RegisterAsync(
        RegisterRequestDto request)
    {
        // 1. Check if email already exists
        var emailExists =
            await _userRepository.ExistsByEmailAsync(request.Email);

        if (emailExists)
        {
            throw new ConflictException(
                "Email is already registered.");
        }

        // 2. Business Validations
        if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length < 2 || request.Name.Trim().Length > 100)
        {
            throw new BadRequestException("Name must be between 2 and 100 characters.");
        }

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            throw new BadRequestException("Email is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Phone) || !Regex.IsMatch(request.Phone.Trim(), @"^\d{10}$"))
        {
            throw new BadRequestException("Phone number must contain exactly 10 digits.");
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            throw new BadRequestException("Password is required.");
        }

        if (request.Password.Length < 8)
        {
            throw new BadRequestException("Password must be at least 8 characters.");
        }

        if (!Regex.IsMatch(
                request.Password,
                @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$"))
        {
            throw new BadRequestException(
                "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
        }

        // Prevent Admin self-registration; public registration only allows User role
        if (!string.IsNullOrWhiteSpace(request.Role))
        {
            if (string.Equals(request.Role.Trim(), Roles.Admin, StringComparison.OrdinalIgnoreCase))
            {
                throw new BadRequestException("Admin self-registration is not allowed. Public registration only creates User accounts.");
            }

            if (!string.Equals(request.Role.Trim(), Roles.User, StringComparison.OrdinalIgnoreCase))
            {
                throw new BadRequestException("Invalid role specified. Public registration only allows 'User'.");
            }
        }

        // 3. Hash password using BCrypt - storing the HashPassword
        var passwordHash = AuthDbSeeder.HashPassword(request.Password);

        // 4. Always assign the User role during public registration (Admin is restricted to seeding)
        var role = Roles.User;

        // 5. Create user object(user entity)
        var user = new User
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim().ToLower(),
            PasswordHash = passwordHash,
            Phone = request.Phone.Trim(),
            Role = role
        };

        //save the user (repository inserts record)
        var createdUser = await _userRepository.CreateAsync(user);

        //we return response 
        return new RegisterResponseDto
        {
            Message = "User registered successfully",
            UserId = createdUser.UserId
        };
    }

    
    //2.Login user
    public async Task<LoginResponseDto> LoginAsync(
        LoginRequestDto request)
    {
        // 1. Fetch user by email
        var user = await _userRepository.GetByEmailAsync(request.Email);

        //if user not found
        if (user == null)
        {
            throw new UnauthorizedException(
                "Invalid email or password.");
        }

        // 2. Verify password
        var isPasswordValid = AuthDbSeeder.VerifyPassword(request.Password, user.PasswordHash);

        //if wrong password
        if (!isPasswordValid)
        {
            throw new UnauthorizedException("Invalid email or password.");
        }

        // 3. Generating JWT
        var token = GenerateJwtToken(user);

        //return Login response
        return new LoginResponseDto
        {
            Token = token,
            UserId = user.UserId,
            Role = user.Role
        };
    }

    
    //3.Get current user 
    public async Task<UserDto> GetCurrentUserAsync(int userId)
    {
        //find user by id
        var user = await _userRepository.GetByIdAsync(userId);

        //if not found
        if (user == null)
        {
            throw new NotFoundException("User not found.");
        }

        //return user details by creating user-dto
        return new UserDto
        {
            UserId = user.UserId,
            Name = user.Name,
            Email = user.Email,
            Phone = user.Phone,
            Role = user.Role
        };
    }

    
    //Generating JWT token
    private string GenerateJwtToken(User user)
    {
        //create token handler(jwt utility object)
        var tokenHandler = new JwtSecurityTokenHandler();

        //converting secret key to bytes 
        var key = Encoding.UTF8.GetBytes( _jwtSettings.SecretKey);

        //claims : Information stored inside token
        var claims = new List<Claim>
        {
            new Claim("UserId", user.UserId.ToString()),
            new Claim(
                ClaimTypes.NameIdentifier,
                user.UserId.ToString()),
            new Claim(
                ClaimTypes.Name,
                user.Name),
            new Claim(
                ClaimTypes.Email,
                user.Email),
            new Claim(
                "Email",
                user.Email),
            new Claim(
                ClaimTypes.Role,
                user.Role),
            new Claim(
                "Role",
                user.Role)
        };

        //creating token descriptor contain : claims, expiry, issuer, audience, secret key
        var tokenDescriptor =
            new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(
                    _jwtSettings.ExpiryMinutes),
                Issuer = _jwtSettings.Issuer,
                Audience = _jwtSettings.Audience,
                SigningCredentials =
                    new SigningCredentials(
                        new SymmetricSecurityKey(key),
                        SecurityAlgorithms.HmacSha256Signature)
            };

        //creation of token
        var token = tokenHandler.CreateToken(tokenDescriptor);

        //convert to string for returning
        return tokenHandler.WriteToken(token);
    }
}