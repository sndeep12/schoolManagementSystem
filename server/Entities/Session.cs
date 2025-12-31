using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("session")]
    public class Session
    {
        [Key]
        [Column("session_id")]
        public int SessionId { get; set; }

        [Column("class_id")]
        public int ClassId { get; set; }

        [ForeignKey("ClassId")]
        public Class Class { get; set; } = null!;

        [Column("session_name")]
        [StringLength(50)]
        public string SessionName { get; set; } = string.Empty; // e.g., "Session 1", "Morning", "9:00-10:00"

        [Column("session_order")]
        public int SessionOrder { get; set; } // Display order (1, 2, 3, etc.)

        [Column("start_time")]
        public TimeSpan? StartTime { get; set; } // Optional start time

        [Column("end_time")]
        public TimeSpan? EndTime { get; set; } // Optional end time

        [Column("is_active")]
        public bool IsActive { get; set; } = true;
    }
}
