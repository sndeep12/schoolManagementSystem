using System;

namespace SchoolSys.API.DTOs
{
    public class CreateSessionDto
    {
        public int ClassId { get; set; }
        public string SessionName { get; set; } = string.Empty;
        public int SessionOrder { get; set; }
        public TimeSpan? StartTime { get; set; }
        public TimeSpan? EndTime { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
