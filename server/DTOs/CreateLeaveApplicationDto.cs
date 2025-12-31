using System;
using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.DTOs
{
    public class CreateLeaveApplicationDto
    {
        [Required]
        public int StudentId { get; set; }

        [Required]
        public string LeaveType { get; set; } = string.Empty;

        [Required]
        public DateTime FromDate { get; set; }

        [Required]
        public DateTime ToDate { get; set; }

        [Required]
        public string Reason { get; set; } = string.Empty;
    }
}
