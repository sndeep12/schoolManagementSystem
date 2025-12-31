using Microsoft.Extensions.Caching.Distributed;
using System;
using System.Threading.Tasks;

namespace SchoolSys.API.Services
{
    public class OtpService : IOtpService
    {
        private readonly IDistributedCache _cache;
        private const int ExpiryMinutes = 5;

        public OtpService(IDistributedCache cache)
        {
            _cache = cache;
        }

        public async Task<string> GenerateOtpAsync(string mobileNumber)
        {
            var otp = new Random().Next(100000, 999999).ToString();
            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(ExpiryMinutes)
            };

            await _cache.SetStringAsync($"OTP_{mobileNumber}", otp, options);
            
            // In a real scenario, integrate with SMS/WhatsApp API here
            Console.WriteLine($"[MOCK SMS] OTP for {mobileNumber}: {otp}");

            return otp;
        }

        public async Task<bool> ValidateOtpAsync(string mobileNumber, string otp)
        {
            var cachedOtp = await _cache.GetStringAsync($"OTP_{mobileNumber}");
            if (cachedOtp == otp)
            {
                await _cache.RemoveAsync($"OTP_{mobileNumber}");
                return true;
            }
            return false;
        }
    }
}
