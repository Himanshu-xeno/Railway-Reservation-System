using System.Reflection;
using AuthService.Data;
using AuthService.Middleware;
using AuthService.Repositories;
using AuthService.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Shared.Common;
using Shared.Settings;
using System.Text;

//create app
var builder = WebApplication.CreateBuilder(args);

// 1. Configure Database Context - register dbcontext in DI
builder.Services.AddDbContext<AuthDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. Configure JWT Settings
//Needs JWT to validate incoming req
//read jwt config from appsettings.json
var jwtSection = builder.Configuration.GetSection("JwtSettings");
//register those settings for injection
builder.Services.Configure<JwtSettings>(jwtSection);
//convert config into JwtSettings obj - provide fallback if not loaded
var jwtSettings = jwtSection.Get<JwtSettings>() ?? new JwtSettings();
if (string.IsNullOrWhiteSpace(jwtSettings.SecretKey) || jwtSettings.SecretKey.Length < 32)
{
    throw new InvalidOperationException("JwtSettings:SecretKey must be configured via user-secrets or environment variables (minimum 32 characters).");
}

// 3. Configure Authentication & JWT Bearer
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings.Issuer,
        ValidAudience = jwtSettings.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.SecretKey)),
        ClockSkew = TimeSpan.Zero
        //No grace period after expiry.
    };
});

//support [Authorize] 
builder.Services.AddAuthorization();

// 4. Register Repositories and Services (Dependency Injection)
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService.Services.AuthService>();

// 5. Add Controllers
builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        // Standardize model validation error response format to match ErrorResponse
        options.InvalidModelStateResponseFactory = context =>
        {
            var errors = context.ModelState
                .Where(e => e.Value?.Errors.Count > 0)
                .SelectMany(e => e.Value!.Errors.Select(err => string.IsNullOrEmpty(err.ErrorMessage) ? "Invalid input format." : err.ErrorMessage))
                .ToList();

            var combinedMessage = string.Join("; ", errors);
            var errorResponse = new ErrorResponse(StatusCodes.Status400BadRequest, combinedMessage);
            return new BadRequestObjectResult(errorResponse);
        };
    });
builder.Services.AddEndpointsApiExplorer();

// 6. Configure Swagger with JWT Support
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Railway Reservation System - Auth Service API",
        Version = "v1",
        Description = "Authentication and User Management Service"
    });

    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        c.IncludeXmlComments(xmlPath);
    }

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// // TEMPORARY: Generate BCrypt hash for admin password
// string adminHash = AuthService.Data.AuthDbSeeder.HashPassword("Admin@123");

// Console.WriteLine("ADMIN BCRYPT HASH: " + adminHash);

var app = builder.Build();

// 7. Auto-Seed Database - insert default data 
using (var scope = app.Services.CreateScope())
{
    //temp service scope create - scoped service(AuthDbCOntext) use during startup app
    var context = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
    try
    {
        AuthDbSeeder.Seed(context);
    }
    catch (Exception ex)
    {
        //Get logging service - To write message to terminal(log file)
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(ex, "Could not seed Auth database on startup. Ensure SQL Server is accessible.");
    }
}

// 8. Configure HTTP Request Pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Auth Service API v1");
    });
}

//Middleware in between request pipeline
//Catch every unhandled exception - returns ugly server error.
app.UseMiddleware<GlobalExceptionMiddleware>();

//Checks JWT Tokens.
app.UseAuthentication();
app.UseAuthorization();

//Connects Controller Routes to URLs. [HttpPost("login")] -> /api/auth/login
app.MapControllers();

//Starts Kestrel Web Server.
//Starts listening for requests.(authservice is live)
app.Run();
