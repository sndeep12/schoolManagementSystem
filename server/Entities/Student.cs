using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    [Table("student")]
    public class Student
    {
        [Key]
        [Column("student_id")]
        public int StudentId { get; set; }

        [Column("user_id")]
        public int UserId { get; set; }

        [ForeignKey("UserId")]
        public User User { get; set; } = null!;

        [Column("branch_id")]
        public int BranchId { get; set; }

        [ForeignKey("BranchId")]
        public Branch Branch { get; set; } = null!;

        [Column("admission_date")]
        public DateTime AdmissionDate { get; set; }

        [Column("sibling_group_id")]
        public int? SiblingGroupId { get; set; }

        [Column("roll_number")]
        [StringLength(50)]
        public string? RollNumber { get; set; }

        [Column("category")]
        [StringLength(50)]
        public string? Category { get; set; }

        [Column("caste")]
        [StringLength(50)]
        public string? Caste { get; set; }

        [Column("medical_history")]
        public string? MedicalHistory { get; set; }

        [Column("national_id")]
        [StringLength(50)]
        public string? NationalId { get; set; }

        [Column("local_id")]
        [StringLength(50)]
        public string? LocalId { get; set; }

        [Column("blood_group")]
        [StringLength(10)]
        public string? BloodGroup { get; set; }

        [Column("house")]
        [StringLength(50)]
        public string? House { get; set; }

        [Column("height")]
        [StringLength(20)]
        public string? Height { get; set; }

        [Column("weight")]
        [StringLength(20)]
        public string? Weight { get; set; }

        [Column("bank_acc")]
        [StringLength(50)]
        public string? BankAcc { get; set; }

        // Parent Details
        [Column("father_name")]
        [StringLength(100)]
        public string? FatherName { get; set; }

        [Column("father_phone")]
        [StringLength(20)]
        public string? FatherPhone { get; set; }

        [Column("father_occupation")]
        [StringLength(100)]
        public string? FatherOccupation { get; set; }

        [Column("mother_name")]
        [StringLength(100)]
        public string? MotherName { get; set; }

        [Column("mother_phone")]
        [StringLength(20)]
        public string? MotherPhone { get; set; }

        [Column("mother_occupation")]
        [StringLength(100)]
        public string? MotherOccupation { get; set; }

        [Column("guardian_name")]
        [StringLength(100)]
        public string? GuardianName { get; set; }

        [Column("guardian_email")]
        [StringLength(150)]
        public string? GuardianEmail { get; set; }

        [Column("guardian_relation")]
        [StringLength(50)]
        public string? GuardianRelation { get; set; }

        [Column("guardian_phone")]
        [StringLength(20)]
        public string? GuardianPhone { get; set; }

        [Column("guardian_occupation")]
        [StringLength(100)]
        public string? GuardianOccupation { get; set; }

        [Column("guardian_address")]
        public string? GuardianAddress { get; set; }

        // Transport & Hostel
        [Column("transport_route")]
        [StringLength(100)]
        public string? TransportRoute { get; set; }

        [Column("vehicle_no")]
        [StringLength(50)]
        public string? VehicleNo { get; set; }

        [Column("hostel_name")]
        [StringLength(100)]
        public string? HostelName { get; set; }

        [Column("hostel_room")]
        [StringLength(50)]
        public string? HostelRoom { get; set; }
    }
}
