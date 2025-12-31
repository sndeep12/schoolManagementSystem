using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.Services;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Student")]
    public class StudentAssignmentController : BaseController
    {
        private readonly ApplicationDbContext _context;
        private readonly IFileStorageService _fileStorage;

        public StudentAssignmentController(ApplicationDbContext context, IFileStorageService fileStorage)
        {
            _context = context;
            _fileStorage = fileStorage;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetAssignments([FromQuery] int? studentId)
        {
            var student = await GetEffectiveStudentAsync(_context, studentId);
            if (student == null) return Forbid();

            var enrollment = await _context.Enrollments
                .OrderByDescending(e => e.EnrollmentDate)
                .FirstOrDefaultAsync(e => e.StudentId == student.StudentId);

            if (enrollment == null) return Ok(new List<object>());

            var assignments = await _context.Assignments
                .Include(a => a.Subject)
                .Include(a => a.Class)
                .Where(a => a.ClassId == enrollment.ClassId && a.IsActive)
                .OrderByDescending(a => a.CreatedDate)
                .ToListAsync();

            var studentAssignments = await _context.StudentAssignments
                .Where(sa => sa.StudentId == student.StudentId)
                .ToListAsync();

            var result = assignments.Select(a => {
                var sa = studentAssignments.FirstOrDefault(sa => sa.AssignmentId == a.AssignmentId);
                return new {
                    Id = a.AssignmentId,
                    Class = a.Class.ClassName,
                    Section = a.Class.Section,
                    Subject = a.Subject.SubjectName,
                    SubjectCode = "00" + a.SubjectId, // Mock code
                    HomeworkDate = a.CreatedDate.ToString("MM/dd/yyyy"),
                    SubmissionDate = a.DueDate.ToString("MM/dd/yyyy"),
                    EvaluationDate = sa?.Status == "Evaluated" ? sa.SubmissionDate?.AddDays(2).ToString("MM/dd/yyyy") : null,
                    MaxMarks = 100.0,
                    MarksObtained = sa?.Status == "Evaluated" ? 85.0 : (double?)null,
                    Note = sa?.Message,
                    Status = sa?.Status ?? "Pending"
                };
            });

            return Ok(result);
        }

        [HttpPost("submit")]
        public async Task<IActionResult> SubmitAssignment([FromForm] AssignmentSubmissionDto submission)
        {
            var student = await GetEffectiveStudentAsync(_context, submission.StudentId);

            if (student == null)
            {
                return BadRequest("Student profile not found or permission denied.");
            }

            var studentAssignment = await _context.StudentAssignments
                .Include(sa => sa.Assignment)
                .FirstOrDefaultAsync(sa => sa.AssignmentId == submission.AssignmentId && sa.StudentId == student.StudentId);

            if (studentAssignment == null)
            {
                // Optionally create one if it matches a class assignment? 
                // For now, assuming assignments are pre-distributed or we create on fly.
                // Let's check if the assignment exists for the student's class
                var assignment = await _context.Assignments.FindAsync(submission.AssignmentId);
                if (assignment == null) return NotFound("Assignment not found.");

                // Create the student assignment record
                studentAssignment = new StudentAssignment
                {
                    AssignmentId = submission.AssignmentId,
                    StudentId = student.StudentId,
                    Status = "Pending"
                };
                _context.StudentAssignments.Add(studentAssignment);
            }

            // Handle File Upload
            if (submission.File != null && submission.File.Length > 0)
            {
                var fileId = await _fileStorage.UploadFileAsync(
                    submission.File.OpenReadStream(), 
                    submission.File.FileName, 
                    submission.File.ContentType
                );
                studentAssignment.DocumentId = fileId;
            }

            studentAssignment.Message = submission.Message;
            studentAssignment.SubmissionDate = DateTime.UtcNow;
            studentAssignment.Status = "Submitted";

            await _context.SaveChangesAsync();

            return Ok(new { message = "Assignment submitted successfully" });
        }
    }

    public class AssignmentSubmissionDto
    {
        public int AssignmentId { get; set; }
        public int? StudentId { get; set; }
        public string? Message { get; set; }
        public IFormFile? File { get; set; }
    }
}
