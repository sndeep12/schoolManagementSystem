using Microsoft.AspNetCore.Mvc;
using SchoolSys.API.Services;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;

namespace SchoolSys.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var token = await _authService.LoginWithPasswordAsync(request.Username, request.Password);
            if (token == null) return Unauthorized("Invalid credentials.");
            return Ok(new { Token = token });
        }

        [HttpPost("login/otp/initiate")]
        public async Task<IActionResult> InitiateOtp([FromBody] OtpInitRequest request)
        {
            try
            {
                var otp = await _authService.InitiateLoginOtpAsync(request.MobileNumber);
                // Return OTP for demo/testing only!
                return Ok(new { Message = "OTP sent.", DevOtp = otp });
            }
            catch (System.Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("login/otp/verify")]
        public async Task<IActionResult> VerifyOtp([FromBody] OtpVerifyRequest request)
        {
            var token = await _authService.LoginWithOtpAsync(request.MobileNumber, request.Otp);
            if (token == null) return Unauthorized("Invalid OTP or Mobile Number.");
            return Ok(new { Token = token });
        }

        [HttpPost("password/reset")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            var success = await _authService.ResetPasswordAsync(request.MobileNumber, request.Otp, request.NewPassword);
            if (!success) return BadRequest("Failed to reset password. Invalid OTP or User.");
            return Ok("Password reset successfully.");
        }
    }

    public class LoginRequest
    {
        [Required] public string Username { get; set; } = string.Empty;
        [Required] public string Password { get; set; } = string.Empty;
    }

    public class OtpInitRequest
    {
        [Required] public string MobileNumber { get; set; } = string.Empty;
    }

    public class OtpVerifyRequest
    {
        [Required] public string MobileNumber { get; set; } = string.Empty;
        [Required] public string Otp { get; set; } = string.Empty;
    }

    public class ResetPasswordRequest
    {
        [Required] public string MobileNumber { get; set; } = string.Empty;
        [Required] public string Otp { get; set; } = string.Empty;
        [Required] public string NewPassword { get; set; } = string.Empty;
    }
}
