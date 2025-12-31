using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExamsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ExamsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ExamDto>>> GetExams([FromQuery] int? classId)
        {
            var query = _context.Exams
                .Include(e => e.Class)
                .Include(e => e.Subject)
                .AsQueryable();

            if (classId.HasValue)
            {
                query = query.Where(e => e.ClassId == classId.Value);
            }

            var exams = await query.ToListAsync();

            return exams.Select(e => new ExamDto
            {
                ExamId = e.ExamId,
                Title = e.Title,
                ClassId = e.ClassId,
                ClassName = e.Class.ClassName,
                SubjectId = e.SubjectId,
                SubjectName = e.Subject.SubjectName,
                ExamDate = e.ExamDate
            }).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ExamDto>> GetExam(int id)
        {
            var exam = await _context.Exams
                .Include(e => e.Class)
                .Include(e => e.Subject)
                .FirstOrDefaultAsync(e => e.ExamId == id);

            if (exam == null)
            {
                return NotFound();
            }

            return new ExamDto
            {
                ExamId = exam.ExamId,
                Title = exam.Title,
                ClassId = exam.ClassId,
                ClassName = exam.Class.ClassName,
                SubjectId = exam.SubjectId,
                SubjectName = exam.Subject.SubjectName,
                ExamDate = exam.ExamDate
            };
        }

        [HttpPost]
        public async Task<ActionResult<ExamDto>> CreateExam(CreateExamDto createDto)
        {
            var exam = new Exam
            {
                Title = createDto.Title,
                ClassId = createDto.ClassId,
                SubjectId = createDto.SubjectId,
                ExamDate = createDto.ExamDate
            };

            _context.Exams.Add(exam);
            await _context.SaveChangesAsync();

            // Fetch related data for DTO
            var classObj = await _context.Classes.FindAsync(createDto.ClassId);
            var subject = await _context.Subjects.FindAsync(createDto.SubjectId);

            var dto = new ExamDto
            {
                ExamId = exam.ExamId,
                Title = exam.Title,
                ClassId = exam.ClassId,
                ClassName = classObj?.ClassName ?? "",
                SubjectId = exam.SubjectId,
                SubjectName = subject?.SubjectName ?? "",
                ExamDate = exam.ExamDate
            };

            return CreatedAtAction(nameof(GetExam), new { id = exam.ExamId }, dto);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteExam(int id)
        {
            var exam = await _context.Exams.FindAsync(id);
            if (exam == null)
            {
                return NotFound();
            }

            _context.Exams.Remove(exam);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
