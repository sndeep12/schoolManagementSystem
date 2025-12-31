using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.Entities
{
    public class LeaveEntitlement
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Role { get; set; } = string.Empty; // e.g., "Teacher", "Principal"

        [Required]
        public string LeaveType { get; set; } = string.Empty; // e.g., "Sick Leave", "Casual Leave"

        public int TotalDays { get; set; } // e.g., 10
    }
}
