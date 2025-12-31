using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("timetable")]
    public class Timetable
    {
        [Key]
        [Column("timetable_id")]
        public int TimetableId { get; set; }

        [Column("class_id")]
        public int ClassId { get; set; }

        [ForeignKey("ClassId")]
        public Class Class { get; set; } = null!;

        [Column("subject_id")]
        public int SubjectId { get; set; }

        [ForeignKey("SubjectId")]
        public Subject Subject { get; set; } = null!;

        [Column("teacher_id")]
        public int TeacherId { get; set; }

        [ForeignKey("TeacherId")]
        public Teacher Teacher { get; set; } = null!;

        [Column("day_of_week")]
        public DayOfWeek DayOfWeek { get; set; }

        [Column("session_id")]
        public int SessionId { get; set; }

        [ForeignKey("SessionId")]
        public Session Session { get; set; } = null!;

        [Column("room_number")]
        [StringLength(20)]
        public string? RoomNumber { get; set; }

        [Column("is_optional")]
        public bool IsOptional { get; set; } = false;

        [Column("is_active")]
        public bool IsActive { get; set; } = true;

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime? UpdatedAt { get; set; }
    }
}
