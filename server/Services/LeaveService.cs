using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;

namespace SchoolSys.API.Services
{
    public class LeaveService : ILeaveService
    {
        private readonly ApplicationDbContext _context;

        public LeaveService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<object>> GetLeaveBalancesAsync(string userRole, int userId)
        {
            var entitlements = await _context.LeaveEntitlements
                .AsNoTracking()
                .Where(e => e.Role == userRole)
                .ToListAsync();

            if (!entitlements.Any())
                return new List<object>();

            int? teacherId = null;
            int? studentId = null;

            if (userRole == "Teacher")
            {
                var teacher = await _context.Teachers.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
                teacherId = teacher?.TeacherId;
            }
            else if (userRole == "Student")
            {
                var student = await _context.Students.AsNoTracking().FirstOrDefaultAsync(s => s.UserId == userId);
                studentId = student?.StudentId;
            }

            var balances = new List<object>();
            foreach (var ent in entitlements)
            {
                int used = 0;
                if (teacherId.HasValue)
                {
                    used = await _context.LeaveApplications
                        .AsNoTracking()
                        .Where(l => l.TeacherId == teacherId 
                                    && l.LeaveType == ent.LeaveType 
                                    && (l.Status == "Approved" || l.Status == "Pending")
                                    && l.FromDate.Year == DateTime.Now.Year)
                        .SumAsync(l => EF.Functions.DateDiffDay(l.FromDate, l.ToDate) + 1);
                }
                else if (studentId.HasValue)
                {
                    used = await _context.LeaveApplications
                        .AsNoTracking()
                        .Where(l => l.StudentId == studentId
                                    && l.LeaveType == ent.LeaveType
                                    && (l.Status == "Approved" || l.Status == "Pending")
                                    && l.FromDate.Year == DateTime.Now.Year)
                        .SumAsync(l => EF.Functions.DateDiffDay(l.FromDate, l.ToDate) + 1);
                }
                
                balances.Add(new 
                {
                    LeaveType = ent.LeaveType,
                    Total = ent.TotalDays,
                    Used = used,
                    Remaining = ent.TotalDays - used
                });
            }
            return balances;
        }

        public async Task<List<LeaveEntitlement>> GetAllEntitlementsAsync()
        {
            return await _context.LeaveEntitlements.AsNoTracking().ToListAsync();
        }

        public async Task UpdateEntitlementsAsync(List<LeaveEntitlement> updates)
        {
            foreach (var update in updates)
            {
                var existing = await _context.LeaveEntitlements.FindAsync(update.Id);
                if (existing != null)
                {
                    existing.TotalDays = update.TotalDays;
                }
            }
            await _context.SaveChangesAsync();
        }

        public async Task<LeaveApplication> ApplyForLeaveAsync(int userId, LeaveApplication leave)
        {
             // Check if user is Teacher
             var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.UserId == userId);
             
             if (teacher != null)
             {
                 leave.TeacherId = teacher.TeacherId;

                 bool exists = await _context.LeaveApplications.AnyAsync(l => 
                    l.TeacherId == teacher.TeacherId &&
                    l.Status != "Rejected" &&
                    l.FromDate <= leave.ToDate && l.ToDate >= leave.FromDate);
                 
                 if (exists) throw new Exception("Leave already applied for the selected dates.");
             }
             else
             {
                 // Check if user is Student
                 var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
                 if (student != null)
                 {
                     leave.StudentId = student.StudentId;

                     bool exists = await _context.LeaveApplications.AnyAsync(l => 
                        l.StudentId == student.StudentId &&
                        l.Status != "Rejected" &&
                        l.FromDate <= leave.ToDate && l.ToDate >= leave.FromDate);
                     
                     if (exists) throw new Exception("Leave already applied for the selected dates.");
                 }
                 else
                 {
                     throw new Exception("User profile (Teacher/Student) not found");
                 }
             }

             leave.Status = "Pending";
             leave.AppliedOn = DateTime.UtcNow;

             _context.LeaveApplications.Add(leave);
             await _context.SaveChangesAsync();
             return leave;
        }

        public async Task<List<LeaveApplication>> GetLeaveHistoryAsync(int userId)
        {
            var teacher = await _context.Teachers.AsNoTracking().FirstOrDefaultAsync(t => t.UserId == userId);
            if (teacher != null)
            {
                return await _context.LeaveApplications
                    .AsNoTracking()
                    .Where(l => l.TeacherId == teacher.TeacherId)
                    .OrderByDescending(l => l.AppliedOn)
                    .ToListAsync();
            }

            var student = await _context.Students.AsNoTracking().FirstOrDefaultAsync(s => s.UserId == userId);
            if (student != null)
            {
                return await _context.LeaveApplications
                    .AsNoTracking()
                    .Where(l => l.StudentId == student.StudentId)
                    .OrderByDescending(l => l.AppliedOn)
                    .ToListAsync();
            }

            return new List<LeaveApplication>();
        }
    }
}
