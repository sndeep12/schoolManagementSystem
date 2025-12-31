using System;
using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.DTOs
{
    public class CreateTimetableDto
    {
        [Required]
        public int ClassId { get; set; }

        [Required]
        public int SubjectId { get; set; }

        [Required]
        public int TeacherId { get; set; }

        [Required]
        public DayOfWeek DayOfWeek { get; set; }

        [Required]
        public int SessionId { get; set; }

        [StringLength(20)]
        public string? RoomNumber { get; set; }
    }
}
