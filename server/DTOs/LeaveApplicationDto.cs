using System;

namespace SchoolSys.API.DTOs
{
    public class LeaveApplicationDto
    {
        public int LeaveId { get; set; }
        public int StudentId { get; set; }
        public string LeaveType { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime AppliedOn { get; set; }
        public string? RejectionReason { get; set; }
    }
}
