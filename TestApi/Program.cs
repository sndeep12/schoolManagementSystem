using System;
using System.Net.Http;
using System.Threading.Tasks;

namespace TestApi
{
    class Program
    {
        static async Task Main(string[] args)
        {
            var client = new HttpClient();
            var start = DateTime.Now;
            try
            {
                Console.WriteLine("Calling API...");
                var response = await client.GetAsync("http://localhost:5243/api/attendance?classId=1&startDate=2025-04-01&endDate=2025-04-30");
                var end = DateTime.Now;
                Console.WriteLine($"Response received in {(end - start).TotalSeconds} seconds.");
                
                if (response.IsSuccessStatusCode)
                {
                    var content = await response.Content.ReadAsStringAsync();
                    Console.WriteLine("Response Content:");
                    Console.WriteLine(content);
                }
                else
                {
                    Console.WriteLine($"Error: {response.StatusCode}");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Exception: {ex.Message}");
            }
        }
    }
}
