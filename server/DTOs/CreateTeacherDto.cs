using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs
{
    public class CreateTeacherDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateTime? Dob { get; set; }
        public Gender? Gender { get; set; }
        
        public string? Qualification { get; set; }
    }
}
