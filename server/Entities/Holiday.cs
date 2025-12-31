using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("holiday")]
    public class Holiday
    {
        [Key]
        [Column("holiday_id")]
        public int HolidayId { get; set; }

        [Column("school_id")]
        public int SchoolId { get; set; }

        [ForeignKey("SchoolId")]
        public School? School { get; set; }

        [Column("holiday_date")]
        public DateTime HolidayDate { get; set; }

        [Column("holiday_name")]
        [StringLength(100)]
        public string HolidayName { get; set; } = string.Empty;

        [Column("description")]
        [StringLength(500)]
        public string? Description { get; set; }

        [Column("is_recurring")]
        public bool IsRecurring { get; set; } = false; // For annual holidays

        [Column("is_active")]
        public bool IsActive { get; set; } = true;
    }
}
