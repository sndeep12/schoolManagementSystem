using System;

namespace SchoolSys.API.DTOs
{
    public class TimetableDto
    {
        public int TimetableId { get; set; }
        public int ClassId { get; set; }
        public string ClassName { get; set; } = string.Empty;
        public int SubjectId { get; set; }
        public string SubjectName { get; set; } = string.Empty;
        public int TeacherId { get; set; }
        public string TeacherName { get; set; } = string.Empty;
        public DayOfWeek DayOfWeek { get; set; }
        public int SessionId { get; set; }
        public string SessionName { get; set; } = string.Empty;
        public TimeSpan? StartTime { get; set; }
        public TimeSpan? EndTime { get; set; }
        public string? RoomNumber { get; set; }
        public bool IsActive { get; set; }
    }
}
