using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public enum AddressType
    {
        Home,
        Work,
        Other
    }

    [Table("address_user")]
    public class AddressUser
    {
        [Key]
        [Column("address_user_id")]
        public int AddressUserId { get; set; }

        [Column("address_id")]
        public int AddressId { get; set; }

        [ForeignKey("AddressId")]
        public Address Address { get; set; } = null!;

        [Column("user_id")]
        public int UserId { get; set; }

        [ForeignKey("UserId")]
        public User User { get; set; } = null!;

        [Column("address_type")]
        public AddressType AddressType { get; set; }

        [Column("is_primary")]
        public bool IsPrimary { get; set; }
    }
}
