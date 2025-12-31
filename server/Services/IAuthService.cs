using SchoolSys.API.Entities;
using System.Threading.Tasks;

namespace SchoolSys.API.Services
{
    public interface IAuthService
    {
        Task<string?> LoginWithPasswordAsync(string username, string password);
        Task<string?> LoginWithOtpAsync(string mobileNumber, string otp);
        Task<string> InitiateLoginOtpAsync(string mobileNumber);
        Task<bool> ResetPasswordAsync(string mobileNumber, string otp, string newPassword);
    }
}
