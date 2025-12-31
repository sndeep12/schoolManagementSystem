using System;

namespace SchoolSys.API.DTOs
{
    public class TenantDto : CreateTenantDto
    {
        public Guid Id { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; }
    }
}
