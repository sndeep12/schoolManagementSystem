using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClassesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ClassesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClassDto>>> GetClasses()
        {
            var classes = await _context.Classes.ToListAsync();

            return classes.Select(c => new ClassDto
            {
                ClassId = c.ClassId,
                ClassName = c.ClassName,
                GradeLevel = c.GradeLevel,
                Section = c.Section
            }).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ClassDto>> GetClass(int id)
        {
            var classObj = await _context.Classes.FindAsync(id);

            if (classObj == null)
            {
                return NotFound();
            }

            return new ClassDto
            {
                ClassId = classObj.ClassId,
                ClassName = classObj.ClassName,
                GradeLevel = classObj.GradeLevel,
                Section = classObj.Section
            };
        }

        [HttpPost]
        public async Task<ActionResult<ClassDto>> CreateClass(CreateClassDto createDto)
        {
            var classObj = new Class
            {
                ClassName = createDto.ClassName,
                GradeLevel = createDto.GradeLevel,
                Section = createDto.Section
            };

            _context.Classes.Add(classObj);
            await _context.SaveChangesAsync();

            var dto = new ClassDto
            {
                ClassId = classObj.ClassId,
                ClassName = classObj.ClassName,
                GradeLevel = classObj.GradeLevel,
                Section = classObj.Section
            };

            return CreatedAtAction(nameof(GetClass), new { id = classObj.ClassId }, dto);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteClass(int id)
        {
            var classObj = await _context.Classes.FindAsync(id);
            if (classObj == null)
            {
                return NotFound();
            }

            _context.Classes.Remove(classObj);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
