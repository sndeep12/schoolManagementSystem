namespace SchoolSys.API.DTOs
{
    public class CreateSchoolDto
    {
        public string Name { get; set; } = string.Empty;
        public string? ContactNumber { get; set; }

        // Address fields
        public string Line1 { get; set; } = string.Empty;
        public string? Line2 { get; set; }
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string Pincode { get; set; } = string.Empty;
        public string Country { get; set; } = string.Empty;

        public string? LogoUrl { get; set; }
        public string? ThemeColor { get; set; }
        public string AttendanceMode { get; set; } = "Daily";

    }
}

