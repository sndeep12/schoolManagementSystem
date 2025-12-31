using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.DTOs;
using SchoolSys.API.Entities;
using SchoolSys.API.Services;

namespace SchoolSys.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IFileStorageService _fileStorageService;

    public UsersController(ApplicationDbContext context, IFileStorageService fileStorageService)
    {
        _context = context;
        _fileStorageService = fileStorageService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers([FromQuery] int? schoolId, [FromQuery] int? branchId, [FromQuery] string? email)
    {
        var query = _context.Users.Include(u => u.Role).AsQueryable();

        // Note: User entity doesn't have SchoolId/BranchId directly. 
        // Logic to filter by School/Branch would require joining with Student/Teacher tables or traversing relationships.
        // For now, I'll implement email filtering and basic list.
        // Implementing complex filtering later if needed.

        if (!string.IsNullOrEmpty(email))
        {
            query = query.Where(u => u.Email == email);
        }

        var users = await query
            .Select(u => new UserDto
            {
                UserId = u.UserId,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                RoleName = u.Role.RoleName,
                PhoneNumber = u.PhoneNumber,
                Dob = u.Dob,
                Gender = u.Gender
            })
            .ToListAsync();

        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UserDto>> GetUser(int id)
    {
        var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.UserId == id);

        if (user == null)
        {
            return NotFound();
        }

        return new UserDto
        {
            UserId = user.UserId,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            RoleName = user.Role.RoleName,
            PhoneNumber = user.PhoneNumber,
            Dob = user.Dob,
            Gender = user.Gender
        };
    }

    [HttpPost]
    public async Task<ActionResult<UserDto>> CreateUser([FromForm] CreateUserDto createDto)
    {
        // Validate Role
        var role = await _context.Roles.FindAsync(createDto.RoleId);
        if (role == null)
        {
            return BadRequest("Invalid Role ID");
        }

        var user = new User
        {
            FirstName = createDto.FirstName,
            LastName = createDto.LastName,
            Email = createDto.Email,
            RoleId = createDto.RoleId,
            PhoneNumber = createDto.PhoneNumber,
            Dob = createDto.Dob,
            Gender = createDto.Gender
        };

        // Profile picture handling if needed (not in User entity currently but in DTO? 
        // User entity doesn't have ProfilePictureUrl in new schema. Ignoring for now or adding it back if requested.)

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var userDto = new UserDto
        {
            UserId = user.UserId,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            RoleName = role.RoleName,
            PhoneNumber = user.PhoneNumber,
            Dob = user.Dob,
            Gender = user.Gender
        };

        return CreatedAtAction(nameof(GetUser), new { id = user.UserId }, userDto);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound();
        }

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
