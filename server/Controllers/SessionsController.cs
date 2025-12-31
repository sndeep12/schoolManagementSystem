using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolSys.API.Data;
using SchoolSys.API.DTOs;
using SchoolSys.API.Entities;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SessionsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public SessionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/sessions?classId=1
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SessionDto>>> GetSessions(
            [FromQuery] int? classId,
            [FromQuery] int? studentId)
        {
            var effectiveClassId = classId;

            if (studentId.HasValue || !classId.HasValue)
            {
                var student = await GetEffectiveStudentAsync(_context, studentId);
                if (student != null)
                {
                    effectiveClassId = classId ?? await GetEffectiveClassIdAsync(_context, student.StudentId);
                }
            }

            var query = _context.Sessions.AsQueryable();

            if (effectiveClassId.HasValue)
            {
                query = query.Where(p => p.ClassId == effectiveClassId.Value);
            }

            var sessions = await query
                .Where(p => p.IsActive)
                .OrderBy(p => p.SessionOrder)
                .ToListAsync();

            return sessions.Select(p => new SessionDto
            {
                SessionId = p.SessionId,
                ClassId = p.ClassId,
                SessionName = p.SessionName,
                SessionOrder = p.SessionOrder,
                StartTime = p.StartTime,
                EndTime = p.EndTime,
                IsActive = p.IsActive
            }).ToList();
        }

        // GET: api/sessions/5
        [HttpGet("{id}")]
        public async Task<ActionResult<SessionDto>> GetSession(int id)
        {
            var session = await _context.Sessions.FindAsync(id);

            if (session == null)
            {
                return NotFound();
            }

            return new SessionDto
            {
                SessionId = session.SessionId,
                ClassId = session.ClassId,
                SessionName = session.SessionName,
                SessionOrder = session.SessionOrder,
                StartTime = session.StartTime,
                EndTime = session.EndTime,
                IsActive = session.IsActive
            };
        }

        // POST: api/sessions
        [HttpPost]
        public async Task<ActionResult<SessionDto>> CreateSession(CreateSessionDto createDto)
        {
            var session = new Session
            {
                ClassId = createDto.ClassId,
                SessionName = createDto.SessionName,
                SessionOrder = createDto.SessionOrder,
                StartTime = createDto.StartTime,
                EndTime = createDto.EndTime,
                IsActive = createDto.IsActive
            };

            _context.Sessions.Add(session);
            await _context.SaveChangesAsync();

            var dto = new SessionDto
            {
                SessionId = session.SessionId,
                ClassId = session.ClassId,
                SessionName = session.SessionName,
                SessionOrder = session.SessionOrder,
                StartTime = session.StartTime,
                EndTime = session.EndTime,
                IsActive = session.IsActive
            };

            return CreatedAtAction(nameof(GetSession), new { id = session.SessionId }, dto);
        }

        // PUT: api/sessions/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSession(int id, CreateSessionDto updateDto)
        {
            var session = await _context.Sessions.FindAsync(id);

            if (session == null)
            {
                return NotFound();
            }

            session.ClassId = updateDto.ClassId;
            session.SessionName = updateDto.SessionName;
            session.SessionOrder = updateDto.SessionOrder;
            session.StartTime = updateDto.StartTime;
            session.EndTime = updateDto.EndTime;
            session.IsActive = updateDto.IsActive;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/sessions/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSession(int id)
        {
            var session = await _context.Sessions.FindAsync(id);

            if (session == null)
            {
                return NotFound();
            }

            // Soft delete
            session.IsActive = false;
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
