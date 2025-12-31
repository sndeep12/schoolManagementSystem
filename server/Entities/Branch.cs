using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("address_branch")] // As per diagram name, though 'branch' would be better. Sticking to diagram.
    public class Branch
    {
        [Key]
        [Column("branch_id")]
        public int BranchId { get; set; }

        [Column("school_id")]
        public int SchoolId { get; set; }

        [ForeignKey("SchoolId")]
        public School School { get; set; } = null!;

        [Column("name")]
        [StringLength(100)]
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
    }
}

