using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public enum LoanStatus
    {
        Active,
        Returned,
        Overdue,
        Lost
    }

    [Table("book_loan")]
    public class BookLoan
    {
        [Key]
        [Column("loan_id")]
        public int LoanId { get; set; }

        [Column("book_id")]
        public int BookId { get; set; }

        [ForeignKey("BookId")]
        public Book Book { get; set; } = null!;

        [Column("student_id")]
        public int StudentId { get; set; }

        [ForeignKey("StudentId")]
        public Student Student { get; set; } = null!;

        [Column("loan_date")]
        public DateTime LoanDate { get; set; }

        [Column("due_date")]
        public DateTime DueDate { get; set; }

        [Column("return_date")]
        public DateTime? ReturnDate { get; set; }

        [Column("status")]
        public LoanStatus Status { get; set; }
    }
}
