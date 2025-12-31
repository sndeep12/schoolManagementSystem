using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.DTOs
{
    public class CreateSubjectDto
    {
        [Required]
        [StringLength(100)]
        public string SubjectName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }
    }
}
