using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs
{
    public class StudentDto
    {
        public int StudentId { get; set; }
        public int UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateTime? Dob { get; set; }
        public Gender? Gender { get; set; }
        
        public int BranchId { get; set; }
        public string BranchName { get; set; } = string.Empty;
        
        // Current Class/Enrollment info
        public int? ClassId { get; set; }
        public string? ClassName { get; set; }
        public string? Section { get; set; }
    }
}
