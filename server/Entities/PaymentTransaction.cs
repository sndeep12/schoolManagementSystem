using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public enum PaymentType
    {
        Tuition,
        LibraryFine,
        ExamFee,
        Transport,
        Other
    }

    public enum PaymentMethod
    {
        Card,
        GPay,
        PhonePe,
        Cash,
        BankTransfer
    }

    public enum PaymentStatus
    {
        Pending,
        Completed,
        Failed,
        Refunded
    }

    [Table("payment_transaction")]
    public class PaymentTransaction
    {
        [Key]
        [Column("transaction_id")]
        public int TransactionId { get; set; }

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("amount")]
        public decimal Amount { get; set; }

        [Column("transaction_date")]
        public DateTime TransactionDate { get; set; } = DateTime.UtcNow;

        [Column("payment_type")]
        public PaymentType Type { get; set; }

        [Column("payment_method")]
        public PaymentMethod Method { get; set; }

        [Column("gateway_ref_id")]
        [StringLength(100)]
        public string? GatewayRefId { get; set; }

        [Column("status")]
        public PaymentStatus Status { get; set; }
    }
}
