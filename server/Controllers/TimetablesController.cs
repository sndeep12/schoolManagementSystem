using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TimetablesController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public TimetablesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/timetables?classId=1
        // GET: api/timetables?teacherId=1
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TimetableDto>>> GetTimetables(
            [FromQuery] int? classId, 
            [FromQuery] int? teacherId,
            [FromQuery] int? studentId)
        {
            var effectiveClassId = classId;
            int? effectiveStudentId = studentId;

            // If it's a student/sibling request
            if (studentId.HasValue || (!classId.HasValue && !teacherId.HasValue))
            {
                var student = await GetEffectiveStudentAsync(_context, studentId);
                if (student != null)
                {
                    effectiveClassId = classId ?? await GetEffectiveClassIdAsync(_context, student.StudentId);
                    effectiveStudentId = student.StudentId;
                }
            }

            var query = _context.Timetables
                .Include(t => t.Class)
                .Include(t => t.Subject)
                .Include(t => t.Teacher).ThenInclude(t => t.User)
                .Include(t => t.Session)
                .AsQueryable();

            if (effectiveClassId.HasValue)
            {
                query = query.Where(t => t.ClassId == effectiveClassId.Value);
            }
            else if (classId.HasValue)
            {
                query = query.Where(t => t.ClassId == classId.Value);
            }

            if (teacherId.HasValue)
            {
                query = query.Where(t => t.TeacherId == teacherId.Value);
            }

            var timetables = await query.OrderBy(t => t.DayOfWeek).ThenBy(t => t.Session.SessionOrder).ToListAsync();

            // Filter optional subjects if studentId is known
            if (effectiveStudentId.HasValue)
            {
                var chosenSubjectIds = await _context.StudentSubjects
                    .Where(ss => ss.StudentId == effectiveStudentId.Value)
                    .Select(ss => ss.SubjectId)
                    .ToListAsync();

                timetables = timetables.Where(t => 
                    !t.IsOptional || chosenSubjectIds.Contains(t.SubjectId)
                ).ToList();
            }

            return timetables.Select(t => new TimetableDto
            {
                TimetableId = t.TimetableId,
                ClassId = t.ClassId,
                ClassName = $"{t.Class.ClassName} {t.Class.Section}",
                SubjectId = t.SubjectId,
                SubjectName = t.Subject.SubjectName,
                TeacherId = t.TeacherId,
                TeacherName = $"{t.Teacher.User.FirstName} {t.Teacher.User.LastName}",
                DayOfWeek = t.DayOfWeek,
                SessionId = t.SessionId,
                SessionName = t.Session.SessionName,
                StartTime = t.Session.StartTime,
                EndTime = t.Session.EndTime,
                RoomNumber = t.RoomNumber,
                IsActive = t.IsActive
            }).ToList();
        }

        // POST: api/timetables
        [HttpPost]
        public async Task<ActionResult<TimetableDto>> CreateTimetable(CreateTimetableDto createDto)
        {
            var timetable = new Timetable
            {
                ClassId = createDto.ClassId,
                SubjectId = createDto.SubjectId,
                TeacherId = createDto.TeacherId,
                DayOfWeek = createDto.DayOfWeek,
                SessionId = createDto.SessionId,
                RoomNumber = createDto.RoomNumber,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _context.Timetables.Add(timetable);
            await _context.SaveChangesAsync();

            // Fetch the created timetable with includes for DTO
            var created = await _context.Timetables
                .Include(t => t.Class)
                .Include(t => t.Subject)
                .Include(t => t.Teacher).ThenInclude(t => t.User)
                .Include(t => t.Session)
                .FirstOrDefaultAsync(t => t.TimetableId == timetable.TimetableId);

            var dto = new TimetableDto
            {
                TimetableId = created!.TimetableId,
                ClassId = created.ClassId,
                ClassName = $"{created.Class.ClassName} {created.Class.Section}",
                SubjectId = created.SubjectId,
                SubjectName = created.Subject.SubjectName,
                TeacherId = created.TeacherId,
                TeacherName = $"{created.Teacher.User.FirstName} {created.Teacher.User.LastName}",
                DayOfWeek = created.DayOfWeek,
                SessionId = created.SessionId,
                SessionName = created.Session.SessionName,
                StartTime = created.Session.StartTime,
                EndTime = created.Session.EndTime,
                RoomNumber = created.RoomNumber,
                IsActive = created.IsActive
            };

            return CreatedAtAction(nameof(GetTimetables), new { classId = created.ClassId }, dto);
        }

        // DELETE: api/timetables/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTimetable(int id)
        {
            var timetable = await _context.Timetables.FindAsync(id);

            if (timetable == null)
            {
                return NotFound();
            }

            _context.Timetables.Remove(timetable);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
