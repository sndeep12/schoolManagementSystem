using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.DTOs
{
    public class UpdateSubjectDto
    {
        [Required]
        [StringLength(100)]
        public string SubjectName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
    }
}
