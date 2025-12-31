using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("leave_application")]
    public class LeaveApplication
    {
        [Key]
        [Column("leave_id")]
        public int LeaveId { get; set; }

        [Column("student_id")]
        public int? StudentId { get; set; } // Nullable if teacher applies

        [ForeignKey("StudentId")]
        public Student? Student { get; set; }

        [Column("teacher_id")]
        public int? TeacherId { get; set; }

        [ForeignKey("TeacherId")]
        public Teacher? Teacher { get; set; }

        [Column("leave_type")]
        [StringLength(50)]
        public string LeaveType { get; set; } = string.Empty; // Sick, Casual, etc.

        [Column("from_date")]
        public DateTime FromDate { get; set; }

        [Column("to_date")]
        public DateTime ToDate { get; set; }

        [Column("reason")]
        [StringLength(500)]
        public string Reason { get; set; } = string.Empty;

        [Column("status")]
        [StringLength(20)]
        public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected

        [Column("applied_on")]
        public DateTime AppliedOn { get; set; } = DateTime.UtcNow;

        [Column("rejection_reason")]
        [StringLength(500)]
        public string? RejectionReason { get; set; }
    }
}
