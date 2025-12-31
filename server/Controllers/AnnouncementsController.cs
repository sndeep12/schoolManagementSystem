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
    public class AnnouncementsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnnouncementsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAnnouncements()
        {
            // Return latest announcements
            // Ideally filter by ClassId of the student
            
            return Ok(await _context.Announcements
                .Include(a => a.Poster)
                .OrderByDescending(a => a.CreatedAt)
                .Take(10)
                .ToListAsync());
        }

        [HttpPost]
        [Authorize(Roles = "Teacher,Admin,SuperAdmin")]
        public async Task<IActionResult> PostAnnouncement([FromBody] AnnouncementRequest request)
        {
            var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value ?? "0");

            var announcement = new Announcement
            {
                Title = request.Title,
                Content = request.Content,
                PostedBy = userId,
                TargetClassId = request.TargetClassId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Announcements.Add(announcement);
            await _context.SaveChangesAsync();
            return Ok(announcement);
        }
    }

    public class AnnouncementRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int? TargetClassId { get; set; }
    }
}
