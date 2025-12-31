using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("address")]
    public class Address
    {
        [Key]
        [Column("address_id")]
        public int AddressId { get; set; }

        [Column("line1")]
        [StringLength(255)]
        public string Line1 { get; set; } = string.Empty;

        [Column("line2")]
        [StringLength(255)]
        public string? Line2 { get; set; }

        [Column("city")]
        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [Column("state")]
        [StringLength(100)]
        public string State { get; set; } = string.Empty;

        [Column("pincode")]
        [StringLength(20)]
        public string Pincode { get; set; } = string.Empty;

        [Column("country")]
        [StringLength(100)]
        public string Country { get; set; } = string.Empty;

        [Column("latitude", TypeName = "decimal(10, 8)")]
        public decimal? Latitude { get; set; }

        [Column("longitude", TypeName = "decimal(11, 8)")]
        public decimal? Longitude { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
