using System.Threading.Tasks;

namespace SchoolSys.API.Services
{
    public interface IOtpService
    {
        Task<string> GenerateOtpAsync(string mobileNumber);
        Task<bool> ValidateOtpAsync(string mobileNumber, string otp);
    }
}
