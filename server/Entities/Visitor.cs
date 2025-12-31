using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("visitor")]
    public class Visitor
    {
        [Key]
        [Column("visitor_id")]
        public int VisitorId { get; set; }

        [Column("name")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Column("purpose")]
        [StringLength(200)]
        public string? Purpose { get; set; }

        [Column("visit_date")]
        public DateTime VisitDate { get; set; }

        [Column("student_id")]
        public int? StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student? Student { get; set; }
    }
}
