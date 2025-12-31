using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public enum RequestStatus
    {
        Pending,
        Approved,
        Rejected,
        Purchased
    }

    [Table("book_request")]
    public class BookRequest
    {
        [Key]
        [Column("request_id")]
        public int RequestId { get; set; }

        [Column("title")]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Column("author")]
        [StringLength(100)]
        public string Author { get; set; } = string.Empty;

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("status")]
        public RequestStatus Status { get; set; } = RequestStatus.Pending;

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
