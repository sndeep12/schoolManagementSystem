using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Services;
using SchoolSys.API.Entities;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;
using System;

namespace SchoolSys.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Student,Parent")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileStorageService _fileService;

        public DashboardController(ApplicationDbContext context, IFileStorageService fileService)
        {
            _context = context;
            _fileService = fileService;
        }

        [HttpGet("student")]
        public async Task<IActionResult> GetStudentDashboard([FromQuery] int? studentId = null)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            // 1. Get the authenticated student profile
            var authStudent = await _context.Students
                .Include(s => s.User)
                .Include(s => s.Branch)
                .ThenInclude(b => b.School)
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (authStudent == null) return Unauthorized("Student profile not found.");

            // 2. Identify target student (either self or a sibling)
            Student targetStudent = authStudent;
            if (studentId.HasValue && studentId.Value != authStudent.StudentId)
            {
                // Verify sibling relationship
                if (!authStudent.SiblingGroupId.HasValue)
                    return Forbid("You do not have permission to view this student's data.");

                var target = await _context.Students
                    .Include(s => s.User)
                    .Include(s => s.Branch)
                    .ThenInclude(b => b.School)
                    .FirstOrDefaultAsync(s => s.StudentId == studentId.Value);

                if (target == null || target.SiblingGroupId != authStudent.SiblingGroupId)
                    return Forbid("You do not have permission to view this student's data.");

                targetStudent = target;
            }

            var student = targetStudent;

            // 3. Get student's current enrollment
            var enrollment = await _context.Enrollments
                .Include(e => e.Class)
                .Where(e => e.StudentId == student.StudentId)
                .OrderByDescending(e => e.EnrollmentDate)
                .FirstOrDefaultAsync();

            var classId = enrollment?.ClassId ?? 0;
            
            // Fallback if no enrollment record (just find Class 5 for demo if needed, but prefer real data)
            if (classId == 0)
            {
                var cls = await _context.Classes.FirstOrDefaultAsync(c => c.ClassName == "Class 5");
                classId = cls?.ClassId ?? 0;
            }

            var currentClassName = enrollment?.Class != null 
                ? $"{enrollment.Class.ClassName} ({enrollment.Class.Section})" 
                : "Not Enrolled";

            // 1. Subject Progress
            var subjects = await _context.SubjectProgresses
                .AsNoTracking()
                .Where(sp => sp.ClassId == classId)
                .Include(sp => sp.Subject)
                .Select(sp => new 
                {
                    Subject = sp.Subject.SubjectName + " (Total)",
                    Progress = sp.CompletionPercentage
                })
                .ToListAsync();

            // 2. Upcoming Classes
            var dayOfWeek = DateTime.UtcNow.DayOfWeek; 
            if (dayOfWeek == DayOfWeek.Saturday || dayOfWeek == DayOfWeek.Sunday) dayOfWeek = DayOfWeek.Monday;

            var upcomingClasses = await _context.Timetables
                .AsNoTracking()
                .Where(t => t.ClassId == classId && t.DayOfWeek == dayOfWeek)
                .Include(t => t.Subject)
                .Include(t => t.Teacher).ThenInclude(tr => tr.User)
                .Include(t => t.Session)
                .OrderBy(t => t.Session.StartTime)
                .Take(4)
                .Select(t => new 
                {
                    Subject = t.Subject.SubjectName,
                    TeacherName = $"{t.Teacher.User.FirstName} {t.Teacher.User.LastName}",
                    TeacherCode = t.Teacher.TeacherId.ToString(),
                    RoomNo = "12",
                    Time = DateTime.Today.Add(t.Session.StartTime.GetValueOrDefault()).ToString("hh:mm tt") + " - " + DateTime.Today.Add(t.Session.EndTime.GetValueOrDefault()).ToString("hh:mm tt"),
                    Image = t.Teacher.User.ProfileImageFileId
                })
                .ToListAsync();

            // 3. Homework
            var homework = await _context.Assignments
                .AsNoTracking()
                .Where(a => a.ClassId == classId && a.IsActive)
                .OrderByDescending(a => a.CreatedDate)
                .Take(5)
                .Select(a => new 
                {
                    Title = a.Title,
                    Subject = a.Subject.SubjectName,
                    DueDate = a.DueDate.ToString("MM/dd/yyyy"),
                    Description = a.Description,
                    Status = _context.StudentAssignments
                        .Where(sa => sa.AssignmentId == a.AssignmentId && sa.StudentId == student.StudentId)
                        .Select(sa => sa.Status)
                        .FirstOrDefault() ?? "Pending",
                    SubmissionDate = _context.StudentAssignments
                        .Where(sa => sa.AssignmentId == a.AssignmentId && sa.StudentId == student.StudentId)
                        .Select(sa => sa.SubmissionDate)
                        .FirstOrDefault()
                })
                .ToListAsync();

            // 4. Visitors
            var visitors = await _context.Visitors
                .AsNoTracking()
                .Where(v => v.StudentId == student.StudentId)
                .OrderByDescending(v => v.VisitDate)
                .Take(5)
                .Select(v => new 
                {
                    Name = v.Name,
                    Purpose = v.Purpose,
                    Date = v.VisitDate.ToString("MM/dd/yyyy")
                })
                .ToListAsync();

            // 5. Library Books
            var libraryBooks = await _context.BookLoans
                .AsNoTracking()
                .Where(bl => bl.StudentId == student.StudentId)
                .Include(bl => bl.Book)
                .OrderByDescending(bl => bl.LoanDate)
                .Take(5)
                .Select(bl => new 
                {
                    BookNo = bl.Book.ISBN,
                    Title = bl.Book.Title,
                    Author = bl.Book.Author,
                    IssueDate = bl.LoanDate.ToString("MM/dd/yyyy"),
                    DueReturn = bl.DueDate.ToString("MM/dd/yyyy"),
                    Status = bl.Status.ToString()
                })
                .ToListAsync();

            // 6. Teacher List
            var teachers = await _context.Timetables
                .AsNoTracking()
                .Where(t => t.ClassId == classId)
                .Select(t => t.Teacher)
                .Distinct()
                .Include(t => t.User)
                .Take(5)
                .Select(t => new 
                {
                    Name = $"{t.User.FirstName} {t.User.LastName}",
                    Role = "Class Teacher",
                    Code = t.TeacherId,
                    Image = t.User.ProfileImageFileId
                })
                .ToListAsync();

            // 7. Notices
            var notices = await _context.Announcements
                .AsNoTracking()
                .OrderByDescending(a => a.CreatedAt)
                .Take(4)
                .Select(a => new 
                {
                    Title = a.Title,
                    Date = a.CreatedAt.ToString("MM/dd/yyyy")
                })
                .ToListAsync();

            // 8. Pending Actions (Aggregated)
            var pendingActions = new List<object>();

            // 8a. Library Due Soon / Overdue
            var libraryAlerts = await _context.BookLoans
                .AsNoTracking()
                .Where(bl => bl.StudentId == student.StudentId && bl.Status == LoanStatus.Active)
                .Include(bl => bl.Book)
                .Where(bl => bl.DueDate <= DateTime.UtcNow.AddDays(7))
                .Select(bl => new 
                {
                    Type = "Library",
                    Title = $"Return '{bl.Book.Title}'",
                    DueDate = bl.DueDate,
                    IsUrgent = bl.DueDate < DateTime.UtcNow
                })
                .ToListAsync();
            
            pendingActions.AddRange(libraryAlerts.Select(a => new { 
                Type = "Library", 
                Title = a.Title, 
                Date = a.DueDate.ToString("MMM dd"), 
                IsUrgent = a.IsUrgent 
            }));

            // 8b. Exams Upcoming (Next 7 days)
            var examAlerts = await _context.Exams
                .AsNoTracking()
                .Where(e => e.ClassId == classId && e.ExamDate >= DateTime.UtcNow && e.ExamDate <= DateTime.UtcNow.AddDays(7))
                .Include(e => e.Subject)
                .Select(e => new 
                {
                    Type = "Exam",
                    Title = $"{e.Subject.SubjectName} Exam",
                    Date = e.ExamDate.ToString("MMM dd"),
                    IsUrgent = e.ExamDate <= DateTime.UtcNow.AddDays(2)
                })
                .ToListAsync();
            pendingActions.AddRange(examAlerts);

            // 8c. Fees (Mock)
            // In a real app, query PaymentTransactions for 'Pending' status
            bool hasPendingFees = (student.StudentId % 2 != 0); // Mock: Odd IDs have pending fees
            if (hasPendingFees)
            {
                pendingActions.Add(new 
                {
                    Type = "Fee",
                    Title = "Tuition Fee Pending",
                    Date = DateTime.UtcNow.AddDays(3).ToString("MMM dd"),
                    IsUrgent = true
                });
            }

            // 8d. Events (Next 14 days)
            var eventAlerts = await _context.Holidays
                .AsNoTracking()
                .Where(h => h.HolidayDate >= DateTime.UtcNow && h.HolidayDate <= DateTime.UtcNow.AddDays(14))
                .Select(h => new 
                {
                    Type = "Event",
                    Title = h.HolidayName,
                    Date = h.HolidayDate.ToString("MMM dd"),
                    IsUrgent = false
                })
                .ToListAsync();
            pendingActions.AddRange(eventAlerts);


            // 9. Siblings
            var siblings = new List<object>();
            if (student.SiblingGroupId.HasValue)
            {
                var siblingList = await _context.Students
                    .AsNoTracking()
                    .Where(s => s.SiblingGroupId == student.SiblingGroupId && s.StudentId != student.StudentId)
                    .Include(s => s.User)
                    .Select(s => new 
                    {
                        StudentId = s.StudentId,
                        FirstName = s.User.FirstName,
                        LastName = s.User.LastName,
                        Image = s.User.ProfileImageFileId
                    })
                    .ToListAsync();
                
                siblings = siblingList.Cast<object>().ToList();
            }

            // 11. Calculate Attendance Percentage
            var attendanceStats = await _context.Attendances
                .Where(a => a.StudentId == student.StudentId)
                .GroupBy(a => 1)
                .Select(g => new 
                {
                    Total = g.Count(),
                    Present = g.Count(a => a.Status == AttendanceStatus.Present || a.Status == AttendanceStatus.Late || a.Status == AttendanceStatus.Excused)
                })
                .FirstOrDefaultAsync();

            string attendancePercent = "0.00%";
            if (attendanceStats != null && attendanceStats.Total > 0)
            {
                var percentage = (double)attendanceStats.Present / attendanceStats.Total * 100;
                attendancePercent = percentage.ToString("F2") + "%";
            }

            return Ok(new 
            {
                Student = new 
                {
                    StudentId = student.StudentId,
                    Name = $"{student.User.FirstName} {student.User.LastName}",
                    Class = currentClassName,
                    AdmissionNo = student.StudentId.ToString(), // Using StudentId as AdmissionNo for now
                    Attendance = attendancePercent
                },
                SchoolName = student.Branch.School.Name,
                Subjects = subjects,
                UpcomingClasses = upcomingClasses,
                Homework = homework,
                Visitors = visitors,
                LibraryBooks = libraryBooks,
                Teachers = teachers,
                Notices = notices,
                PendingActions = pendingActions,
                Siblings = siblings
            });
        }
    }
}
