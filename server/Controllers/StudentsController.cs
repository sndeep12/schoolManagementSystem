using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StudentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public StudentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile([FromQuery] int? studentId = null)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var authStudent = await _context.Students
                .Include(s => s.User)
                .Include(s => s.Branch)
                .ThenInclude(b => b.School)
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (authStudent == null) return NotFound("Student profile not found.");

            // Identify target student (either self or a sibling)
            Student student = authStudent;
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

                student = target;
            }

            var enrollment = await _context.Enrollments
                .Include(e => e.Class)
                .Where(e => e.StudentId == student.StudentId)
                .OrderByDescending(e => e.EnrollmentDate)
                .FirstOrDefaultAsync();

            var fees = await _context.PaymentTransactions
                .Where(p => p.StudentId == student.StudentId)
                .OrderByDescending(p => p.TransactionDate)
                .ToListAsync();

            var documents = await _context.StudentDocuments
                .Where(d => d.UserId == student.UserId)
                .ToListAsync();

            var behaviour = await _context.StudentBehaviours
                .Where(b => b.StudentId == student.StudentId)
                .OrderByDescending(b => b.Date)
                .ToListAsync();

            return Ok(new
            {
                Details = new
                {
                    student.StudentId,
                    Name = $"{student.User.FirstName} {student.User.LastName}",
                    student.RollNumber,
                    AdmissionNo = student.StudentId.ToString(), // Admission No represented by ID for now
                    Class = enrollment?.Class.ClassName,
                    ClassId = enrollment?.Class.ClassId,
                    Section = enrollment?.Class.Section,
                    student.User.Gender,
                    Dob = student.User.Dob?.ToString("MM/dd/yyyy"),
                    AdmissionDate = student.AdmissionDate.ToString("MM/dd/yyyy"),
                    student.Category,
                    student.Caste,
                    Mobile = student.User.PhoneNumber,
                    student.User.Email,
                    student.MedicalHistory,
                    student.NationalId,
                    student.LocalId,
                    student.BloodGroup,
                    student.House,
                    student.Height,
                    student.Weight,
                    student.BankAcc,
                    Parents = new
                    {
                        Father = new { Name = student.FatherName, Phone = student.FatherPhone, Job = student.FatherOccupation },
                        Mother = new { Name = student.MotherName, Phone = student.MotherPhone, Job = student.MotherOccupation },
                        Guardian = new { Name = student.GuardianName, Email = student.GuardianEmail, Relation = student.GuardianRelation, Phone = student.GuardianPhone, Job = student.GuardianOccupation, Address = student.GuardianAddress }
                    },
                    Transport = new
                    {
                        Route = student.TransportRoute,
                        Vehicle = student.VehicleNo
                    },
                    Hostel = new
                    {
                        Name = student.HostelName,
                        Room = student.HostelRoom
                    },
                    SchoolName = student.Branch.School.Name,
                    ProfileImage = student.User.ProfileImageFileId
                },
                Fees = fees.Select(f => new
                {
                    Name = f.Type.ToString() + " Fees",
                    DueDate = f.TransactionDate.AddDays(7).ToString("MM/dd/yyyy"), // Mock due date
                    Status = f.Status.ToString(),
                    Amount = f.Amount.ToString("N2"),
                    Paid = f.Status == PaymentStatus.Completed ? f.Amount.ToString("N2") : "0.00",
                    Balance = f.Status == PaymentStatus.Completed ? "0.00" : f.Amount.ToString("N2"),
                    Id = f.TransactionId.ToString(),
                    Mode = f.Method.ToString(),
                    Date = f.TransactionDate.ToString("MM/dd/yyyy")
                }),
                Documents = documents.Select(d => new
                {
                    d.DocumentName,
                    d.FileName
                }),
                Behaviour = behaviour.Select(b => new
                {
                    b.Title,
                    b.Point,
                    Date = b.Date.ToString("MM/dd/yyyy"),
                    b.Description,
                    b.AssignedBy
                })
            });
        }

        [HttpGet("siblings")]
        public async Task<IActionResult> GetSiblings()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null) return NotFound("Student not found.");

            if (!student.SiblingGroupId.HasValue)
                return Ok(new List<object>());

            var siblings = await _context.Students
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

            return Ok(siblings);
        }

        [HttpGet("{id}/enrollments")]
        public async Task<IActionResult> GetEnrollments(int id)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var authStudent = await _context.Students.AsNoTracking().FirstOrDefaultAsync(s => s.UserId == userId);
            if (authStudent == null) return NotFound("Student not found.");

            // If requesting data for a different student, verify sibling relationship
            if (id != authStudent.StudentId)
            {
                if (!authStudent.SiblingGroupId.HasValue)
                    return Forbid("You do not have permission to view this student's data.");

                var isSibling = await _context.Students.AnyAsync(s => s.StudentId == id && s.SiblingGroupId == authStudent.SiblingGroupId);
                if (!isSibling)
                    return Forbid("You do not have permission to view this student's data.");
            }

            var enrollments = await _context.Enrollments
                .Include(e => e.Class)
                .Where(e => e.StudentId == id)
                .OrderByDescending(e => e.EnrollmentDate)
                .Select(e => new
                {
                    e.EnrollmentId,
                    e.ClassId,
                    e.Class.ClassName,
                    e.Class.Section,
                    e.EnrollmentDate,
                    Year = e.EnrollmentDate.Year
                })
                .ToListAsync();

            return Ok(enrollments);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<StudentDto>>> GetStudents([FromQuery] int? branchId, [FromQuery] int? classId)
        {
            var query = _context.Students
                .Include(s => s.User)
                .Include(s => s.Branch)
                .AsQueryable();

            if (branchId.HasValue)
            {
                query = query.Where(s => s.BranchId == branchId.Value);
            }

            if (classId.HasValue)
            {
                var studentIdsInClass = await _context.Enrollments
                    .Where(e => e.ClassId == classId.Value)
                    .Select(e => e.StudentId)
                    .ToListAsync();
                
                query = query.Where(s => studentIdsInClass.Contains(s.StudentId));
            }

            var students = await query.ToListAsync();
            var studentDtos = new List<StudentDto>();

            foreach (var s in students)
            {
                var enrollment = await _context.Enrollments
                    .Include(e => e.Class)
                    .Where(e => e.StudentId == s.StudentId)
                    .OrderByDescending(e => e.EnrollmentDate)
                    .FirstOrDefaultAsync();

                studentDtos.Add(new StudentDto
                {
                    StudentId = s.StudentId,
                    UserId = s.UserId,
                    FirstName = s.User.FirstName,
                    LastName = s.User.LastName,
                    Email = s.User.Email,
                    PhoneNumber = s.User.PhoneNumber,
                    Dob = s.User.Dob,
                    Gender = s.User.Gender,
                    BranchId = s.BranchId,
                    BranchName = s.Branch.Name,
                    ClassId = enrollment?.ClassId,
                    ClassName = enrollment?.Class.ClassName,
                    Section = enrollment?.Class.Section
                });
            }

            return Ok(studentDtos);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<StudentDto>> GetStudent(int id)
        {
            var student = await _context.Students
                .Include(s => s.User)
                .Include(s => s.Branch)
                .FirstOrDefaultAsync(s => s.StudentId == id);

            if (student == null)
            {
                return NotFound();
            }

            var enrollment = await _context.Enrollments
                .Include(e => e.Class)
                .Where(e => e.StudentId == student.StudentId)
                .OrderByDescending(e => e.EnrollmentDate)
                .FirstOrDefaultAsync();

            return new StudentDto
            {
                StudentId = student.StudentId,
                UserId = student.UserId,
                FirstName = student.User.FirstName,
                LastName = student.User.LastName,
                Email = student.User.Email,
                PhoneNumber = student.User.PhoneNumber,
                Dob = student.User.Dob,
                Gender = student.User.Gender,
                BranchId = student.BranchId,
                BranchName = student.Branch.Name,
                ClassId = enrollment?.ClassId,
                ClassName = enrollment?.Class.ClassName,
                Section = enrollment?.Class.Section
            };
        }

        [HttpPost]
        public async Task<ActionResult<StudentDto>> CreateStudent(CreateStudentDto createDto)
        {
            // Simplified for this task
            return BadRequest("Not implemented in this scope.");
        }
    }
}
