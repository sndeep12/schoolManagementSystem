using SchoolSys.API.Entities;


namespace SchoolSys.API.Services
{
    public interface ILeaveService
    {
        Task<List<object>> GetLeaveBalancesAsync(string userRole, int userId);
        Task<List<LeaveEntitlement>> GetAllEntitlementsAsync();
        Task UpdateEntitlementsAsync(List<LeaveEntitlement> updates);
        Task<LeaveApplication> ApplyForLeaveAsync(int userId, LeaveApplication leave);
        Task<List<LeaveApplication>> GetLeaveHistoryAsync(int userId); // New method for history
    }
}
