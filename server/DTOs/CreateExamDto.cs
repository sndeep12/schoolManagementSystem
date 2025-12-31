namespace SchoolSys.API.DTOs
{
    public class CreateExamDto
    {
        public string Title { get; set; } = string.Empty;
        public int ClassId { get; set; }
        public int SubjectId { get; set; }
        public DateTime ExamDate { get; set; }
    }
}
