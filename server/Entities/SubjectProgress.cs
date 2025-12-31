using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("subject_progress")]
    public class SubjectProgress
    {
        [Key]
        [Column("progress_id")]
        public int ProgressId { get; set; }

        [Column("class_id")]
        public int ClassId { get; set; }

        [ForeignKey("ClassId")]
        public Class Class { get; set; } = null!;

        [Column("subject_id")]
        public int SubjectId { get; set; }

        [ForeignKey("SubjectId")]
        public Subject Subject { get; set; } = null!;

        [Column("completion_percentage")]
        public int CompletionPercentage { get; set; } // 0 to 100
    }
}
