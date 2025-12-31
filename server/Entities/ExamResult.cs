using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("exam_result")]
    public class ExamResult
    {
        [Key]
        [Column("result_id")]
        public int ResultId { get; set; }

        [Column("exam_id")]
        public int ExamId { get; set; }

        [ForeignKey("ExamId")]
        public Exam Exam { get; set; } = null!;

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("marks_obtained", TypeName = "decimal(5, 2)")]
        public decimal MarksObtained { get; set; }
    }
}
