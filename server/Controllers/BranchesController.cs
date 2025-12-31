using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;
using SchoolSys.API.DTOs;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BranchesController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public BranchesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<BranchDto>>> GetBranches([FromQuery] int? schoolId)
        {
            var query = _context.Branches.Include(b => b.Address).AsQueryable();

            if (schoolId.HasValue)
            {
                query = query.Where(b => b.SchoolId == schoolId.Value);
            }

            var branches = await query.ToListAsync();

            return branches.Select(b => new BranchDto
            {
                BranchId = b.BranchId,
                SchoolId = b.SchoolId,
                Name = b.Name,
                ContactNumber = b.ContactNumber,
                AddressId = b.AddressId,
                AddressLine1 = b.Address?.Line1,
                City = b.Address?.City
            }).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BranchDto>> GetBranch(int id)
        {
            var branch = await _context.Branches.Include(b => b.Address).FirstOrDefaultAsync(b => b.BranchId == id);

            if (branch == null)
            {
                return NotFound();
            }

            return new BranchDto
            {
                BranchId = branch.BranchId,
                SchoolId = branch.SchoolId,
                Name = branch.Name,
                ContactNumber = branch.ContactNumber,
                AddressId = branch.AddressId,
                AddressLine1 = branch.Address?.Line1,
                City = branch.Address?.City
            };
        }

        [HttpPost]
        public async Task<ActionResult<BranchDto>> CreateBranch(CreateBranchDto branchDto)
        {
            // Verify School exists
            var schoolExists = await _context.Schools.AnyAsync(s => s.SchoolId == branchDto.SchoolId);
            if (!schoolExists)
            {
                return BadRequest("Invalid SchoolId");
            }

            // Create Address using shared logic from BaseController
            var address = CreateAddressFromDto(branchDto);
            _context.Addresses.Add(address);
            await _context.SaveChangesAsync();

            var branch = new Branch
            {
                SchoolId = branchDto.SchoolId,
                Name = branchDto.Name,
                ContactNumber = branchDto.ContactNumber,
                AddressId = address.AddressId
            };

            _context.Branches.Add(branch);
            await _context.SaveChangesAsync();

            var resultDto = new BranchDto
            {
                BranchId = branch.BranchId,
                SchoolId = branch.SchoolId,
                Name = branch.Name,
                ContactNumber = branch.ContactNumber,
                AddressId = branch.AddressId,
                AddressLine1 = address.Line1,
                City = address.City
            };

            return CreatedAtAction(nameof(GetBranch), new { id = branch.BranchId }, resultDto);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBranch(int id)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null)
            {
                return NotFound();
            }

            _context.Branches.Remove(branch);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
