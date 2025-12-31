using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("book")]
    public class Book
    {
        [Key]
        [Column("book_id")]
        public int BookId { get; set; }

        [Column("title")]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;

        [Column("author")]
        [StringLength(100)]
        public string Author { get; set; } = string.Empty;

        [Column("isbn")]
        [StringLength(20)]
        public string? ISBN { get; set; }

        [Column("category")]
        [StringLength(50)]
        public string? Category { get; set; }

        [Column("shelf_location")]
        [StringLength(50)]
        public string? ShelfLocation { get; set; }

        [Column("total_copies")]
        public int TotalCopies { get; set; }

        [Column("available_copies")]
        public int AvailableCopies { get; set; }

        // Stored in MongoDB, referenced here
        [Column("thumbnail_id")]
        [StringLength(50)]
        public string? ThumbnailId { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
