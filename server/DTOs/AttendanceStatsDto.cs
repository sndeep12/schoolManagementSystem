namespace SchoolSys.API.DTOs
{
    public class AttendanceStatsDto
    {
        public int TotalWorkingDays { get; set; }
        public int TotalPresent { get; set; }
        public int TotalAbsent { get; set; }
        public int TotalLate { get; set; }
        public decimal AttendancePercentage { get; set; }
        public int TotalHolidays { get; set; }
        public int TotalWeekends { get; set; }
    }
}
