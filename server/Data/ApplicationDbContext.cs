using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Entities;

namespace SchoolSys.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public DbSet<LeaveEntitlement> LeaveEntitlements { get; set; }

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<Address> Addresses { get; set; }
        public DbSet<School> Schools { get; set; }
        public DbSet<Branch> Branches { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<AddressUser> AddressUsers { get; set; }
        public DbSet<Class> Classes { get; set; }
        public DbSet<Subject> Subjects { get; set; }
        public DbSet<Student> Students { get; set; }
        public DbSet<Teacher> Teachers { get; set; }
        public DbSet<TeacherSubject> TeacherSubjects { get; set; }
        public DbSet<Timetable> Timetables { get; set; }
        public DbSet<Enrollment> Enrollments { get; set; }
        public DbSet<Exam> Exams { get; set; }
        public DbSet<ExamResult> ExamResults { get; set; }
        public DbSet<Attendance> Attendances { get; set; }
        public DbSet<Session> Sessions { get; set; }
        public DbSet<Holiday> Holidays { get; set; }
        public DbSet<LeaveApplication> LeaveApplications { get; set; }
        public DbSet<StudentDocument> StudentDocuments { get; set; }
        public DbSet<Visitor> Visitors { get; set; }
        public DbSet<StudentAssignment> StudentAssignments { get; set; }
        public DbSet<SubjectProgress> SubjectProgresses { get; set; }
        public DbSet<StudentBehaviour> StudentBehaviours { get; set; }
        public DbSet<StudentSubject> StudentSubjects { get; set; }

        // Library
        public DbSet<Book> Books { get; set; }
        public DbSet<BookLoan> BookLoans { get; set; }
        public DbSet<BookReservation> BookReservations { get; set; }
        public DbSet<BookRequest> BookRequests { get; set; }

        // Payments
        public DbSet<PaymentTransaction> PaymentTransactions { get; set; }

        // Announcements
        public DbSet<Announcement> Announcements { get; set; }

        // Academics
        public DbSet<Assignment> Assignments { get; set; }

        // Transport
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<SchoolSys.API.Entities.Route> Routes { get; set; }
        public DbSet<RouteStop> RouteStops { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure relationships if needed beyond attributes
            // Example: Composite keys or specific delete behaviors

            modelBuilder.Entity<AddressUser>()
                .HasOne(au => au.User)
                .WithMany()
                .HasForeignKey(au => au.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AddressUser>()
                .HasOne(au => au.Address)
                .WithMany()
                .HasForeignKey(au => au.AddressId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
