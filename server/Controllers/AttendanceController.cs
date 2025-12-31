using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AttendanceDto>>> GetAttendance([FromQuery] int? classId, [FromQuery] DateTime? date)
        {
            var query = _context.Attendances
                .Include(a => a.Student).ThenInclude(s => s.User)
                .Include(a => a.Class)
                .Include(a => a.Session)
                .AsQueryable();

            if (classId.HasValue)
            {
                query = query.Where(a => a.ClassId == classId.Value);
            }

            if (date.HasValue)
            {
                var dateOnly = date.Value.Date;
                query = query.Where(a => a.Date.Date == dateOnly);
            }

            if (Request.Query.ContainsKey("startDate") && Request.Query.ContainsKey("endDate"))
            {
                if (DateTime.TryParse(Request.Query["startDate"], out DateTime startDate) && 
                    DateTime.TryParse(Request.Query["endDate"], out DateTime endDate))
                {
                    query = query.Where(a => a.Date.Date >= startDate.Date && a.Date.Date <= endDate.Date);
                }
            }


            var attendance = await query.ToListAsync();

            return attendance.Select(a => new AttendanceDto
            {
                AttendanceId = a.AttendanceId,
                StudentId = a.StudentId,
                StudentName = $"{a.Student.User.FirstName} {a.Student.User.LastName}",
                ClassId = a.ClassId,
                ClassName = a.Class.ClassName,
                Date = a.Date,
                Status = a.Status.ToString(),
                SessionId = a.SessionId,
                SessionName = a.Session.SessionName,
                Remarks = a.Remarks
            }).ToList();
        }

        [HttpPost]
        public async Task<ActionResult<AttendanceDto>> MarkAttendance(CreateAttendanceDto createDto)
        {
            var attendance = new Attendance
            {
                StudentId = createDto.StudentId,
                ClassId = createDto.ClassId,
                Date = createDto.Date,
                Status = createDto.Status,
                SessionId = createDto.SessionId,
                Remarks = createDto.Remarks,
                CreatedAt = DateTime.UtcNow
            };

            _context.Attendances.Add(attendance);
            await _context.SaveChangesAsync();

            // Fetch for DTO
            var student = await _context.Students.Include(s => s.User).FirstOrDefaultAsync(s => s.StudentId == createDto.StudentId);
            var classObj = await _context.Classes.FindAsync(createDto.ClassId);
            var session = await _context.Sessions.FindAsync(createDto.SessionId);

            var dto = new AttendanceDto
            {
                AttendanceId = attendance.AttendanceId,
                StudentId = attendance.StudentId,
                StudentName = student != null ? $"{student.User.FirstName} {student.User.LastName}" : "",
                ClassId = attendance.ClassId,
                ClassName = classObj?.ClassName ?? "",
                Date = attendance.Date,
                Status = attendance.Status.ToString(),
                SessionId = attendance.SessionId,
                SessionName = session?.SessionName ?? "",
                Remarks = attendance.Remarks
            };

            return CreatedAtAction(nameof(GetAttendance), new { classId = attendance.ClassId, date = attendance.Date }, dto);
        }
        
        // GET: api/attendance/stats?studentId=1&classId=1&startDate=2025-01-01&endDate=2025-12-31
        [HttpGet("stats")]
        public async Task<ActionResult<AttendanceStatsDto>> GetAttendanceStats(
            [FromQuery] int? studentId,
            [FromQuery] int? classId,
            [FromQuery] DateTime startDate,
            [FromQuery] DateTime endDate)
        {
            var student = await GetEffectiveStudentAsync(_context, studentId);
            if (student == null) return Forbid();

            var effectiveStudentId = student.StudentId;
            var effectiveClassId = classId ?? await GetEffectiveClassIdAsync(_context, effectiveStudentId) ?? 0;

            // Get all attendance records for the student in the date range
            var attendanceRecords = await _context.Attendances
                .Where(a => a.StudentId == effectiveStudentId && 
                           a.ClassId == effectiveClassId &&
                           a.Date.Date >= startDate.Date && 
                           a.Date.Date <= endDate.Date)
                .ToListAsync();

            // Refetch student with branch and school for calculation
            student = await _context.Students
                .Include(s => s.Branch)
                .ThenInclude(b => b.School)
                .FirstOrDefaultAsync(s => s.StudentId == effectiveStudentId);

            if (student == null)
            {
                return NotFound("Student not found");
            }

            var schoolId = student.Branch.SchoolId;

            // Get holidays in the date range
            var holidays = await _context.Holidays
                .Where(h => h.SchoolId == schoolId &&
                           h.IsActive &&
                           h.HolidayDate.Date >= startDate.Date &&
                           h.HolidayDate.Date <= endDate.Date)
                .ToListAsync();

            // Calculate statistics
            var totalDays = (endDate.Date - startDate.Date).Days + 1;
            var weekendDays = 0;
            var holidayDates = holidays.Select(h => h.HolidayDate.Date).ToHashSet();

            // Count weekends (Sundays)
            for (var date = startDate.Date; date <= endDate.Date; date = date.AddDays(1))
            {
                if (date.DayOfWeek == DayOfWeek.Sunday)
                {
                    weekendDays++;
                }
            }

            var totalWorkingDays = totalDays - weekendDays - holidayDates.Count;

            // Group by date and count unique days
            var attendanceByDate = attendanceRecords
                .GroupBy(a => a.Date.Date)
                .ToList();

            var totalPresent = 0;
            var totalAbsent = 0;
            var totalLate = 0;

            foreach (var dateGroup in attendanceByDate)
            {
                var date = dateGroup.Key;
                
                // Skip weekends and holidays
                if (date.DayOfWeek == DayOfWeek.Sunday || holidayDates.Contains(date))
                {
                    continue;
                }

                var records = dateGroup.ToList();
                
                // Check if any period is present
                var hasPresent = records.Any(r => r.Status == AttendanceStatus.Present);
                var hasAbsent = records.Any(r => r.Status == AttendanceStatus.Absent);
                var hasLate = records.Any(r => r.Status == AttendanceStatus.Late);

                // Count the day based on majority status
                var presentCount = records.Count(r => r.Status == AttendanceStatus.Present);
                var absentCount = records.Count(r => r.Status == AttendanceStatus.Absent);
                var lateCount = records.Count(r => r.Status == AttendanceStatus.Late);

                if (presentCount > absentCount && presentCount > lateCount)
                {
                    totalPresent++;
                }
                else if (absentCount > presentCount && absentCount > lateCount)
                {
                    totalAbsent++;
                }
                else if (lateCount > 0)
                {
                    totalLate++;
                }
                else if (hasPresent)
                {
                    totalPresent++;
                }
            }

            var attendancePercentage = totalWorkingDays > 0 
                ? (decimal)totalPresent / totalWorkingDays * 100 
                : 0;

            return new AttendanceStatsDto
            {
                TotalWorkingDays = totalWorkingDays,
                TotalPresent = totalPresent,
                TotalAbsent = totalAbsent,
                TotalLate = totalLate,
                AttendancePercentage = Math.Round(attendancePercentage, 2),
                TotalHolidays = holidayDates.Count,
                TotalWeekends = weekendDays
            };
        }
    }
}
