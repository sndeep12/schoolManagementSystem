using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TeacherDashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TeacherDashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("overview")]
        public async Task<IActionResult> GetDashboardOverview()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null) return Unauthorized();

                int userId = int.Parse(userIdClaim.Value);
                var teacher = await _context.Teachers
                    .Include(t => t.User)
                    .FirstOrDefaultAsync(t => t.UserId == userId);

                if (teacher == null) return NotFound("Teacher profile not found");

                // 1. Upcoming Classes (from Timetable) - Simplified mock logic for now or fetch real if data exists
                var today = DateTime.UtcNow.Date;
                var dayOfWeek = today.DayOfWeek.ToString(); // Monday, Tuesday...

                // 2. Upcoming Exams
                var upcomingExams = await _context.Exams
                    .Include(e => e.Class)
                    .Include(e => e.Subject)
                    .Where(e => e.ExamDate >= today)
                    .OrderBy(e => e.ExamDate)
                    .Take(5)
                    .Select(e => new 
                    {
                        e.ExamId,
                        e.Title,
                        ClassName = e.Class.ClassName,
                        SubjectName = e.Subject.SubjectName,
                        Date = e.ExamDate
                    })
                    .ToListAsync();

                // 3. Holidays
                var holidays = await _context.Holidays
                    .Where(h => h.IsActive && h.HolidayDate >= today)
                    .OrderBy(h => h.HolidayDate)
                    .Take(3)
                    .ToListAsync();

                // 4. Assignments (Homework) created by this teacher
                var assignments = await _context.Assignments
                    .Include(a => a.Class)
                    .Where(a => a.TeacherId == teacher.TeacherId && a.IsActive)
                    .OrderByDescending(a => a.CreatedDate)
                    .Take(5)
                    .Select(a => new
                    {
                        a.AssignmentId,
                        a.Title,
                        ClassName = a.Class.ClassName,
                        a.DueDate
                    })
                    .ToListAsync();

                // 5. Leave Plan (Teacher's leaves)
                var myLeaves = await _context.LeaveApplications
                    .Where(l => l.TeacherId == teacher.TeacherId)
                    .OrderByDescending(l => l.FromDate)
                    .Take(3)
                    .Select(l => new
                    {
                        l.LeaveType,
                        l.FromDate,
                        l.ToDate,
                        l.Status
                    })
                    .ToListAsync();

                // 6. Analytics (Mean/Median) - Requires complex query
                // Fetching exam results for subjects this teacher teaches
                var subjectsTaught = await _context.TeacherSubjects
                    .Where(ts => ts.TeacherId == teacher.TeacherId)
                    .Select(ts => ts.SubjectId)
                    .ToListAsync();

                var analytics = new List<object>();
                
                // Demo logic: Aggregating processed results
                // In real app, group by Exam/Class/Subject
                var rawResults = await _context.ExamResults
                    .Include(er => er.Exam)
                    .ThenInclude(e => e.Class)
                    .Include(er => er.Exam.Subject)
                    .Where(er => subjectsTaught.Contains(er.Exam.SubjectId))
                    .GroupBy(er => new { er.Exam.ExamId, er.Exam.Title, ClassName = er.Exam.Class.ClassName, SubjectName = er.Exam.Subject.SubjectName })
                    .Select(g => new
                    {
                        Exam = g.Key.Title,
                        Class = g.Key.ClassName,
                        Subject = g.Key.SubjectName,
                        Average = g.Average(r => r.MarksObtained),
                        Max = g.Max(r => r.MarksObtained),
                        Count = g.Count()
                    })
                    .Take(5)
                    .ToListAsync();

                return Ok(new
                {
                    TeacherName = $"{teacher.User.FirstName} {teacher.User.LastName}",
                    UpcomingExams = upcomingExams,
                    Holidays = holidays,
                    Assignments = assignments,
                    MyLeaves = myLeaves,
                    Analytics = rawResults
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}
