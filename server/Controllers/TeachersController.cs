using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TeachersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TeachersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TeacherDto>>> GetTeachers()
        {
            var teachers = await _context.Teachers.Include(t => t.User).ToListAsync();

            return teachers.Select(t => new TeacherDto
            {
                TeacherId = t.TeacherId,
                UserId = t.UserId,
                FirstName = t.User.FirstName,
                LastName = t.User.LastName,
                Email = t.User.Email,
                PhoneNumber = t.User.PhoneNumber,
                Dob = t.User.Dob,
                Gender = t.User.Gender,
                Qualification = t.Qualification
            }).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TeacherDto>> GetTeacher(int id)
        {
            var teacher = await _context.Teachers.Include(t => t.User).FirstOrDefaultAsync(t => t.TeacherId == id);

            if (teacher == null)
            {
                return NotFound();
            }

            return new TeacherDto
            {
                TeacherId = teacher.TeacherId,
                UserId = teacher.UserId,
                FirstName = teacher.User.FirstName,
                LastName = teacher.User.LastName,
                Email = teacher.User.Email,
                PhoneNumber = teacher.User.PhoneNumber,
                Dob = teacher.User.Dob,
                Gender = teacher.User.Gender,
                Qualification = teacher.Qualification
            };
        }

        [HttpPost]
        public async Task<ActionResult<TeacherDto>> CreateTeacher(CreateTeacherDto createDto)
        {
            var teacherRole = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "Teacher");
            if (teacherRole == null) return BadRequest("Teacher Role not found");

            var user = new User
            {
                FirstName = createDto.FirstName,
                LastName = createDto.LastName,
                Email = createDto.Email,
                PhoneNumber = createDto.PhoneNumber,
                Dob = createDto.Dob,
                Gender = createDto.Gender,
                RoleId = teacherRole.RoleId
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var teacher = new Teacher
            {
                UserId = user.UserId,
                Qualification = createDto.Qualification
            };
            _context.Teachers.Add(teacher);
            await _context.SaveChangesAsync();

            var dto = new TeacherDto
            {
                TeacherId = teacher.TeacherId,
                UserId = user.UserId,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Dob = user.Dob,
                Gender = user.Gender,
                Qualification = teacher.Qualification
            };

            return CreatedAtAction(nameof(GetTeacher), new { id = teacher.TeacherId }, dto);
        }
    }
}
