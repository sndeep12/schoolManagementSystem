using System;
using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.Entities
{
    public class StudentDocument
    {
        public int Id { get; set; }

        public int UserId { get; set; } // Linked to the user (Student)

        [Required]
        public string DocumentName { get; set; } // e.g. "Passport", "Mark Sheet"

        public string FileName { get; set; } // Original file name

        public long FileSize { get; set; }

        public string ContentType { get; set; }

        public string FileId { get; set; } // ID from MongoDB GridFS

        public DateTime UploadedOn { get; set; } = DateTime.UtcNow;

        public string UploadedBy { get; set; } // Name of user who uploaded
    }
}
