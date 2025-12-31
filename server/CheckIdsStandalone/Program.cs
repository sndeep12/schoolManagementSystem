using System;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CheckIdsStandalone
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
            optionsBuilder.UseMySql("Server=localhost;Database=schoolsys;User=root;Password=India$12;", 
                new MySqlServerVersion(new Version(8, 0, 23)));

            using (var context = new AppDbContext(optionsBuilder.Options))
            {
                var student = context.Users.FirstOrDefault(u => u.Email == "student@school.com");
                if (student != null)
                {
                    Console.WriteLine($"User Found: {student.FirstName} {student.LastName}, ID: {student.UserId}");
                    var studEntity = context.Students.FirstOrDefault(s => s.UserId == student.UserId);
                    if (studEntity != null)
                    {
                        Console.WriteLine($"Student Entity ID: {studEntity.StudentId}");
                        
                        var attendance = context.Attendances.FirstOrDefault(a => a.StudentId == studEntity.StudentId);
                        if (attendance != null)
                        {
                            Console.WriteLine($"Attendance Found. ClassId: {attendance.ClassId}");
                        }
                    }
                }
                
                var cls = context.Classes.FirstOrDefault(c => c.ClassName == "Class 5" && c.Section == "A");
                if (cls != null)
                {
                    Console.WriteLine($"Class 'Class 5 - A' ID: {cls.ClassId}");
                }
            }
        }
    }

    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
        public DbSet<User> Users { get; set; }
        public DbSet<Student> Students { get; set; }
        public DbSet<Class> Classes { get; set; }
        public DbSet<Attendance> Attendances { get; set; }
    }

    [Table("user")]
    public class User
    {
        [Key, Column("user_id")] public int UserId { get; set; }
        [Column("email")] public string Email { get; set; }
        [Column("first_name")] public string FirstName { get; set; }
        [Column("last_name")] public string LastName { get; set; }
    }

    [Table("student")]
    public class Student
    {
        [Key, Column("student_id")] public int StudentId { get; set; }
        [Column("user_id")] public int UserId { get; set; }
    }

    [Table("class")]
    public class Class
    {
        [Key, Column("class_id")] public int ClassId { get; set; }
        [Column("class_name")] public string ClassName { get; set; }
        [Column("section")] public string Section { get; set; }
    }

    [Table("attendance")]
    public class Attendance
    {
        [Key, Column("attendance_id")] public int AttendanceId { get; set; }
        [Column("student_id")] public int StudentId { get; set; }
        [Column("class_id")] public int ClassId { get; set; }
    }
}
