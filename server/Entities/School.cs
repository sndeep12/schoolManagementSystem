using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("school")]
    public class School
    {
        [Key]
        [Column("school_id")]
        public int SchoolId { get; set; }

        [Column("name")]
        [StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [Column("contact_number")]
        [StringLength(20)]
        public string? ContactNumber { get; set; }

        [Column("address_id")]
        public int? AddressId { get; set; }

        [ForeignKey("AddressId")]
        public Address? Address { get; set; }

        [Column("logo_url")]
        [StringLength(500)]
        public string? LogoUrl { get; set; }

        [Column("theme_color")]
        [StringLength(50)]
        public string? ThemeColor { get; set; }

        [Column("attendance_mode")]
        [StringLength(20)]
        public string AttendanceMode { get; set; } = "Daily"; // Daily, Session, Period

    }
}

