using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("announcement")]
    public class Announcement
    {
        [Key]
        [Column("announcement_id")]
        public Guid AnnouncementId { get; set; }

        [Column("title")]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Column("content")]
        public string Content { get; set; } = string.Empty;

        [Column("posted_by")]
        public int PostedBy { get; set; } // User ID of Teacher/Admin

        [ForeignKey("PostedBy")]
        public User Poster { get; set; } = null!;

        [Column("target_class_id")]
        public int? TargetClassId { get; set; } // Null for School-wide

        [ForeignKey("TargetClassId")]
        public Class? TargetClass { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
