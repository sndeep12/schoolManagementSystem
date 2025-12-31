namespace SchoolSys.API.DTOs
{
    public class BranchDto
    {
        public int BranchId { get; set; }
        public int SchoolId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? ContactNumber { get; set; }
        
        // Address details
        public int? AddressId { get; set; }
        public string? AddressLine1 { get; set; }
        public string? City { get; set; }

        public string? LogoUrl { get; set; }
        public string? ThemeColor { get; set; }
    }
}

