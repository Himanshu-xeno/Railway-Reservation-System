using System.Reflection;
using Microsoft.AspNetCore.Mvc; //gives ControllerBase, IActionResult, ApiController, HttpGet (controllers)
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models; //swagger documentation
using PaymentService.Data;
using PaymentService.Middleware;
using PaymentService.Repositories;
using PaymentService.Services;
using Shared.Common;

//Building the WebApplication
var builder = WebApplication.CreateBuilder(args);

// 1. Configure Database Context - registering db
builder.Services.AddDbContext<PaymentDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. Register Repositories and Services
builder.Services.AddScoped<IPaymentRepository, PaymentRepository>();
builder.Services.AddScoped<IPaymentService, PaymentService.Services.PaymentService>();

// 3. Add Controllers
builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        //runs when validation fails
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
    //without this swagger not able to find endpoints
builder.Services.AddEndpointsApiExplorer();

// 4. Configure Swagger
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Railway Reservation System - Payment Service API",
        Version = "v1",
        Description = "Simulated Payment and Refund Service"
    });

    var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        c.IncludeXmlComments(xmlPath);
    }
});

//Build application
var app = builder.Build();

// 5. Ensure DB created
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<PaymentDbContext>();
    try
    {
        context.Database.EnsureCreated();
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(ex, "Could not ensure Payment database on startup. Ensure SQL Server is accessible.");
    }
}

// 6. Pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Payment Service API v1");
    });
}

//adds custom middleware into ASP.net request pipeline
app.UseMiddleware<GlobalExceptionMiddleware>();

//Find all Controller classes and connect their routes to URLs.
app.MapControllers();

//Start the web server and begin listening for requests. (kestrel web server)
app.Run();
