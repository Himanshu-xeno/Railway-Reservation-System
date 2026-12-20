//Runs : Every time application starts (Program.cs calling)

using AuthService.Models;
using Shared.Constants;

namespace AuthService.Data;


//No need to create obj(static) - direct acces via AuthDbSeeder
public static class AuthDbSeeder
{
    public static void Seed(AuthDbContext context)
    {
        context.Database.EnsureCreated();

        if (!context.Users.Any())
        {
            var users = new List<User>
            {
                new User
                {
                    Name = "System Administrator",
                    Email = "admin@railway.com",
                    PasswordHash = HashPassword("Admin@123"),
                    Phone = "9999999999",
                    Role = Roles.Admin
                },
                new User
                {
                    Name = "Rahul Sharma",
                    Email = "rahul@example.com",
                    PasswordHash = HashPassword("Rahul@123"),
                    Phone = "9876543210",
                    Role = Roles.User
                },
                new User
                {
                    Name = "Priya Singh",
                    Email = "priya@example.com",
                    PasswordHash = HashPassword("Priya@123"),
                    Phone = "9876543211",
                    Role = Roles.User
                }
            };

            context.Users.AddRange(users);
            context.SaveChanges();
        }
    }

    public static string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 11);
    }

    public static bool VerifyPassword(string password, string storedHash)
    {
        if (string.IsNullOrWhiteSpace(storedHash))
        {
            return false;
        }

        try
        {
            return BCrypt.Net.BCrypt.Verify(password, storedHash);
        }
        catch (BCrypt.Net.SaltParseException)
        {
            return false;
        }
    }
}
