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
    public class BooksController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BooksController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetBooks([FromQuery] string? search, [FromQuery] string? category)
        {
            var query = _context.Books.AsQueryable();

            if (!string.IsNullOrEmpty(search))
                query = query.Where(b => b.Title.Contains(search) || b.Author.Contains(search));

            if (!string.IsNullOrEmpty(category))
                query = query.Where(b => b.Category == category);

            return Ok(await query.ToListAsync());
        }

        [HttpPost("loan/{bookId}")]
        public async Task<IActionResult> LoanBook(int bookId)
        {
            // Simple logic: if copies > 0, create loan
            // In real app, get StudentId from User Claims
            
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null) return BadRequest("Only students can loan books.");

            var book = await _context.Books.FindAsync(bookId);
            if (book == null) return NotFound("Book not found.");
            if (book.AvailableCopies <= 0) return BadRequest("Book not available.");

            // Check if already loaned
            var activeLoan = await _context.BookLoans.AnyAsync(l => l.BookId == bookId && l.StudentId == student.StudentId && l.Status == LoanStatus.Active);
            if (activeLoan) return BadRequest("You already have this book.");

            book.AvailableCopies--;
            
            var loan = new BookLoan
            {
                BookId = bookId,
                StudentId = student.StudentId,
                LoanDate = DateTime.UtcNow,
                DueDate = DateTime.UtcNow.AddDays(7),
                Status = LoanStatus.Active
            };

            _context.BookLoans.Add(loan);
            await _context.SaveChangesAsync();

            return Ok(loan);
        }

        [HttpPost("reserve/{bookId}")]
        public async Task<IActionResult> ReserveBook(int bookId)
        {
             var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null) return BadRequest("Only students can reserve books.");

            var book = await _context.Books.FindAsync(bookId);
            if (book == null) return NotFound();
            if (book.AvailableCopies > 0) return BadRequest("Book is available, you can loan it directly.");

             var reservation = new BookReservation
            {
                BookId = bookId,
                StudentId = student.StudentId,
                RequestDate = DateTime.UtcNow,
                Status = ReservationStatus.Pending
            };

            _context.BookReservations.Add(reservation);
            await _context.SaveChangesAsync();
            return Ok("Reserved successfully.");
        }

        [HttpPost("request")]
        public async Task<IActionResult> RequestBook([FromBody] BookRequestDto request)
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null) return BadRequest("Only students can request books.");

            var newRequest = new BookRequest
            {
                StudentId = student.StudentId,
                Title = request.Title,
                Author = request.Author,
                Status = RequestStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.BookRequests.Add(newRequest);
            await _context.SaveChangesAsync();
            return Ok(newRequest);
        }
        [HttpGet("my-loans")]
        public async Task<IActionResult> GetMyLoans()
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null) return BadRequest("Only students can view loans.");

            var loans = await _context.BookLoans
                .Include(l => l.Book)
                .Where(l => l.StudentId == student.StudentId)
                .OrderByDescending(l => l.LoanDate)
                .Select(l => new
                {
                    l.LoanId,
                    BookTitle = l.Book.Title,
                    BookAuthor = l.Book.Author,
                    l.LoanDate,
                    l.DueDate,
                    l.ReturnDate,
                    Status = l.Status.ToString()
                })
                .ToListAsync();

            return Ok(loans);
        }
    }

    public class BookRequestDto
    {
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
    }
}
