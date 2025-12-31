using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("enrollment")]
    public class Enrollment
    {
        [Key]
        [Column("enrollment_id")]
        public int EnrollmentId { get; set; }

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("class_id")]
        public int ClassId { get; set; }

        [ForeignKey("ClassId")]
        public Class Class { get; set; } = null!;

        [Column("enrollment_date")]
        public DateTime EnrollmentDate { get; set; }
    }
}
