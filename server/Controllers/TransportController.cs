using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.Entities;

namespace SchoolSys.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class TransportController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public TransportController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("route")]
        public async Task<IActionResult> GetRoute([FromQuery] int? studentId)
        {
            var student = await GetEffectiveStudentAsync(_context, studentId);
            if (student == null) return Forbid();
            // For Demo: Return the first available route as "My Route"
            // In a real app, we would link Route to Student via a junction table
            // or a nullable RouteId on the Student entity.
            
            // Assuming "Brooklyn West" demo logic
            var route = await _context.Routes
                .Include(r => r.Vehicle)
                .Include(r => r.Stops)
                .FirstOrDefaultAsync();

            if (route == null) return NotFound("No transport route assigned.");

            // Flatten for UI if needed or return structure
            var response = new 
            {
                route.RouteId,
                route.Title,
                Vehicle = new {
                    route.Vehicle.VehicleNumber,
                    route.Vehicle.VehicleModel,
                    route.Vehicle.DriverName,
                    route.Vehicle.DriverLicense,
                    route.Vehicle.DriverContact,
                    route.Vehicle.YearMade
                },
                Stops = route.Stops.OrderBy(s => s.Order).Select(s => new {
                    s.StopId,
                    s.StopName,
                    s.PickupTime,
                    s.Distance
                })
            };

            return Ok(response);
        }
    }
}
