namespace SchoolSys.API.DTOs
{
    public class CreateClassDto
    {
        public string ClassName { get; set; } = string.Empty;
        public int GradeLevel { get; set; }
        public string Section { get; set; } = string.Empty;
    }
}
