using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SchoolSys.API.Entities;
using SchoolSys.API.Services;
using System.Security.Claims;

namespace SchoolSys.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LeaveController : ControllerBase
    {
        private readonly ILeaveService _leaveService;

        public LeaveController(ILeaveService leaveService)
        {
            _leaveService = leaveService;
        }

        // GET: api/Leave/balance
        [HttpGet("balance")]
        [Authorize]
        public async Task<IActionResult> GetLeaveBalance()
        {
            var userRole = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.Role)?.Value;
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userRole) || string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var balances = await _leaveService.GetLeaveBalancesAsync(userRole, userId);
            return Ok(balances);
        }

        // GET: api/Leave/entitlements (For Config Page)
        [HttpGet("entitlements")]
        [Authorize(Roles = "Principal,Admin")]
        public async Task<IActionResult> GetAllEntitlements()
        {
            return Ok(await _leaveService.GetAllEntitlementsAsync());
        }

        // PUT: api/Leave/entitlements (Update Config)
        [HttpPut("entitlements")]
        [Authorize(Roles = "Principal,Admin")]
        public async Task<IActionResult> UpdateEntitlements([FromBody] List<LeaveEntitlement> updates)
        {
            await _leaveService.UpdateEntitlementsAsync(updates);
            return Ok(updates);
        }

        // POST: api/Leave/apply
        [HttpPost("apply")]
        [Authorize(Roles = "Teacher,Student")]
        public async Task<IActionResult> ApplyLeave([FromBody] LeaveApplication leave)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            try 
            {
                var result = await _leaveService.ApplyForLeaveAsync(userId, leave);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // GET: api/Leave/history (New Endpoint)
        [HttpGet("history")]
        [Authorize(Roles = "Teacher,Student")]
        public async Task<IActionResult> GetLeaveHistory()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
                return Unauthorized();

            var history = await _leaveService.GetLeaveHistoryAsync(userId);
            return Ok(history);
        }
    }
}
