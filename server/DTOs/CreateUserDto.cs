using SchoolSys.API.Entities;
using Microsoft.AspNetCore.Http;

namespace SchoolSys.API.DTOs;

public class CreateUserDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int RoleId { get; set; }
    public string? PhoneNumber { get; set; }
    public DateTime? Dob { get; set; }
    public Gender? Gender { get; set; }
    public string Password { get; set; } = string.Empty;
}
