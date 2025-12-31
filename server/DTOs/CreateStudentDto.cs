using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs
{
    public class CreateStudentDto
    {
        public int UserId { get; set; } // If user already exists, or we create user here? 
        // Usually Student creation involves creating a User account too.
        // Let's assume we pass User details here to create both, or just UserId if separated.
        // Given the UI usually has one form, I'll include User details here.
        
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }
        public DateTime? Dob { get; set; }
        public Gender? Gender { get; set; }
        
        public int BranchId { get; set; }
        public int ClassId { get; set; } // Initial enrollment
        public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
    }
}
