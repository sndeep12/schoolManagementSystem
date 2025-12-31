using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SchoolsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public SchoolsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<SchoolDto>>> GetSchools()
        {
            var schools = await _context.Schools.Include(s => s.Address).ToListAsync();

            return schools.Select(s => new SchoolDto
            {
                SchoolId = s.SchoolId,
                Name = s.Name,
                ContactNumber = s.ContactNumber,
                AddressId = s.AddressId,
                AddressLine1 = s.Address?.Line1,
                City = s.Address?.City
            }).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<SchoolDto>> GetSchool(int id)
        {
            var school = await _context.Schools.Include(s => s.Address).FirstOrDefaultAsync(s => s.SchoolId == id);

            if (school == null)
            {
                return NotFound();
            }

            return new SchoolDto
            {
                SchoolId = school.SchoolId,
                Name = school.Name,
                ContactNumber = school.ContactNumber,
                AddressId = school.AddressId,
                AddressLine1 = school.Address?.Line1,
                City = school.Address?.City
            };
        }

        [HttpPost]
        public async Task<ActionResult<SchoolDto>> CreateSchool(CreateSchoolDto schoolDto)
        {
            // Create Address using shared logic from BaseController
            var address = CreateAddressFromDto(schoolDto);
            _context.Addresses.Add(address);
            await _context.SaveChangesAsync();

            var school = new School
            {
                Name = schoolDto.Name,
                ContactNumber = schoolDto.ContactNumber,
                AddressId = address.AddressId
            };

            _context.Schools.Add(school);
            await _context.SaveChangesAsync();

            var resultDto = new SchoolDto
            {
                SchoolId = school.SchoolId,
                Name = school.Name,
                ContactNumber = school.ContactNumber,
                AddressId = school.AddressId,
                AddressLine1 = address.Line1,
                City = address.City
            };

            return CreatedAtAction(nameof(GetSchool), new { id = school.SchoolId }, resultDto);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSchool(int id)
        {
            var school = await _context.Schools.FindAsync(id);
            if (school == null)
            {
                return NotFound();
            }

            _context.Schools.Remove(school);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
