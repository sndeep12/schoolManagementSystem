using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using System.Threading.Tasks;

namespace SchoolSys.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PaymentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PaymentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("pending")]
        public async Task<IActionResult> GetPendingPayments()
        {
            // Logic to get pending fees. For demo, we might return a static list or query if seeded.
            // Assuming we calculate fees dynamically or have a Fees table (which we don't yet, simplified).
            // Let's just return a mock list of dues for the logged in student (or parent's children).
            
            return Ok(new[]
            {
                new { Title = "Tuition Fee - Term 1", Amount = 5000, DueDate = DateTime.UtcNow.AddDays(10) },
                new { Title = "Transport Fee", Amount = 1500, DueDate = DateTime.UtcNow.AddDays(5) }
            });
        }

        [HttpPost("pay")]
        public async Task<IActionResult> MakePayment([FromBody] PaymentRequest request)
        {
             // Mock Payment Gateway processing
             await Task.Delay(1000); // Simulate delay

             // In real app, verify signature etc.
             
             // Save transaction
             var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
             // Ideally map User -> Parent -> Students. For demo, assuming User is Student or Parent acting for Student.
             // Simplified: Finding first student linked to user (or assume request contains StudentId)
             
             // Let's assume the user IS the student/parent and we just record it.
             
             var transaction = new PaymentTransaction
             {
                 StudentId = request.StudentId, // Trusting client for demo
                 Amount = request.Amount,
                 Type = PaymentType.Tuition,
                 Method = request.Method,
                 Status = PaymentStatus.Completed,
                 TransactionDate = DateTime.UtcNow,
                 GatewayRefId = Guid.NewGuid().ToString()
             };

             _context.PaymentTransactions.Add(transaction);
             await _context.SaveChangesAsync();

             return Ok(new { success = true, transactionId = transaction.TransactionId });
        }
    }

    public class PaymentRequest
    {
        public int StudentId { get; set; }
        public decimal Amount { get; set; }
        public PaymentMethod Method { get; set; }
    }
}
