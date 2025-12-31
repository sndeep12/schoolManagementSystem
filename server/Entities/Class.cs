using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("class")]
    public class Class
    {
        [Key]
        [Column("class_id")]
        public int ClassId { get; set; }

        [Column("class_name")]
        [StringLength(50)]
        public string ClassName { get; set; } = string.Empty;

        [Column("grade_level")]
        public int GradeLevel { get; set; }

        [Column("section")]
        [StringLength(10)]
        public string Section { get; set; } = string.Empty;
    }
}
