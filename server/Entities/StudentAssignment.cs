using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("student_assignment")]
    public class StudentAssignment
    {
        [Key]
        [Column("student_assignment_id")]
        public int StudentAssignmentId { get; set; }

        [Column("assignment_id")]
        public int AssignmentId { get; set; }

        [ForeignKey("AssignmentId")]
        public Assignment Assignment { get; set; } = null!;

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("submission_date")]
        public DateTime? SubmissionDate { get; set; }

        [Column("status")]
        [StringLength(50)]
        public string Status { get; set; } = "Pending"; // Pending, Submitted, Late

        [Column("document_id")]
        [StringLength(255)]
        public string? DocumentId { get; set; }

        [Column("message")]
        public string? Message { get; set; }
    }
}
