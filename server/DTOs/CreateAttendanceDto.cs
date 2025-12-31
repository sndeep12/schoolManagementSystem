using SchoolSys.API.Entities;

namespace SchoolSys.API.DTOs
{
    public class CreateAttendanceDto
    {
        public int StudentId { get; set; }
        public int ClassId { get; set; }
        public DateTime Date { get; set; }
        public AttendanceStatus Status { get; set; }
        public int SessionId { get; set; }
        public string? Remarks { get; set; }

    }
}
