using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs;

public class UserDto
{
    public int UserId { get; set; }
    public int? SchoolId { get; set; } // Derived from Branch->School or direct? User doesn't have SchoolId directly in new schema, only via Branch or Role context? 
    // Wait, User has RoleId. BranchId is optional?
    // Let's look at User entity: UserId, RoleId, FirstName, LastName, Email, PhoneNumber, Dob, Gender.
    // It doesn't have BranchId or SchoolId directly?
    // Ah, the diagram shows User linked to Branch via... wait.
    // Diagram: User has RoleId.
    // Student has UserId and BranchId.
    // Teacher has UserId.
    // So User itself is generic.
    // But for DTO, we might want to return related info.
    // I'll keep it simple for now matching User entity.
    
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string RoleName { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public DateTime? Dob { get; set; }
    public Gender? Gender { get; set; }
}
