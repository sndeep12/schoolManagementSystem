using Microsoft.AspNetCore.Mvc;
using SchoolSys.API.Entities;
using SchoolSys.API.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    public class BaseController : ControllerBase
    {
        protected async Task<Student?> GetEffectiveStudentAsync(ApplicationDbContext context, int? requestedStudentId = null)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return null;

            var authStudent = await context.Students
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (authStudent == null) return null;

            if (requestedStudentId.HasValue && requestedStudentId.Value != authStudent.StudentId)
            {
                // Verify sibling relationship
                if (!authStudent.SiblingGroupId.HasValue)
                    return null;

                var target = await context.Students
                    .Include(s => s.User)
                    .FirstOrDefaultAsync(s => s.StudentId == requestedStudentId.Value);

                if (target == null || target.SiblingGroupId != authStudent.SiblingGroupId)
                    return null;

                return target;
            }

            return authStudent;
        }

        protected async Task<int?> GetEffectiveClassIdAsync(ApplicationDbContext context, int studentId)
        {
            var enrollment = await context.Enrollments
                .OrderByDescending(e => e.EnrollmentDate)
                .FirstOrDefaultAsync(e => e.StudentId == studentId);

            return enrollment?.ClassId;
        }

        protected Address CreateAddressFromDto(dynamic dto)
        {
            return new Address
            {
                Line1 = dto.Line1,
                Line2 = dto.Line2,
                City = dto.City,
                State = dto.State,
                Pincode = dto.Pincode,
                Country = dto.Country,
                CreatedAt = DateTime.UtcNow
            };
        }
    }
}
