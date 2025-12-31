using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [System.Text.Json.Serialization.JsonConverter(typeof(System.Text.Json.Serialization.JsonStringEnumConverter))]
    public enum AttendanceStatus
    {
        Present,
        Absent,
        Late,
        Excused,
        Holiday
    }

    [Table("attendance")]
    public class Attendance
    {
        [Key]
        [Column("attendance_id")]
        public int AttendanceId { get; set; }

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("class_id")]
        public int ClassId { get; set; }

        [ForeignKey("ClassId")]
        public Class Class { get; set; } = null!;

        [Column("date")]
        public DateTime Date { get; set; }

        [Column("status")]
        public AttendanceStatus Status { get; set; }

        [Column("session_id")]
        public int SessionId { get; set; }

        [ForeignKey("SessionId")]
        public Session Session { get; set; } = null!;

        [Column("subject_id")]
        public int? SubjectId { get; set; } // Nullable for backward compatibility

        [ForeignKey("SubjectId")]
        public Subject? Subject { get; set; }

        [Column("remarks")]
        [StringLength(200)]
        public string? Remarks { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Column("updated_at")]
        public DateTime? UpdatedAt { get; set; }

    }
}
