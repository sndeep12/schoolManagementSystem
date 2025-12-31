using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;

namespace SchoolSys.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IOtpService _otpService;
        private readonly IConfiguration _configuration;

        public AuthService(ApplicationDbContext context, IOtpService otpService, IConfiguration configuration)
        {
            _context = context;
            _otpService = otpService;
            _configuration = configuration;
        }

        public async Task<string?> LoginWithPasswordAsync(string username, string password)
        {
            // For now, username can be email or mobile
            var user = await _context.Users.Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Email == username || u.PhoneNumber == username);

            if (user == null || user.PasswordHash != HashPassword(password)) 
            {
                return null;
            }

            return GenerateJwtToken(user);
        }

        public async Task<string> InitiateLoginOtpAsync(string mobileNumber)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == mobileNumber);
            if (user == null) throw new Exception("User not found.");

            return await _otpService.GenerateOtpAsync(mobileNumber);
        }

        public async Task<string?> LoginWithOtpAsync(string mobileNumber, string otp)
        {
            var isValid = await _otpService.ValidateOtpAsync(mobileNumber, otp);
            if (!isValid) return null;

            var user = await _context.Users.Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.PhoneNumber == mobileNumber);

            return user == null ? null : GenerateJwtToken(user);
        }

        public async Task<bool> ResetPasswordAsync(string mobileNumber, string otp, string newPassword)
        {
            var isValid = await _otpService.ValidateOtpAsync(mobileNumber, otp);
            if (!isValid) return false;

            var user = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == mobileNumber);
            if (user == null) return false;

            user.PasswordHash = HashPassword(newPassword);
            await _context.SaveChangesAsync();
            return true;
        }

        private string GenerateJwtToken(User user)
        {
            var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Key"] ?? "SecretKeyMustBeLongerThanThisForHmacSha256");
            var tokenHandler = new JwtSecurityTokenHandler();
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                    new Claim(ClaimTypes.Name, user.FirstName),
                    new Claim(ClaimTypes.Role, user.Role.RoleName),
                    new Claim(ClaimTypes.Email, user.Email)
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"]
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        // TODO: Use better hashing in production (BCrypt/Argon2)
        private string HashPassword(string password)
        {
            using var sha256 = System.Security.Cryptography.SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(bytes);
        }
    }
}
