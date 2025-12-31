using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs
{
    public class TeacherDto
    {
        public int TeacherId { get; set; }
        public int UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateTime? Dob { get; set; }
        public Gender? Gender { get; set; }
        
        public string? Qualification { get; set; }
    }
}
