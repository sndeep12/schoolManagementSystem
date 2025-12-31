using System.ComponentModel.DataAnnotations;

namespace SchoolSys.API.Entities
{
    public class Vehicle
    {
        [Key]
        public int VehicleId { get; set; }

        public string VehicleNumber { get; set; } = string.Empty;
        public string VehicleModel { get; set; } = string.Empty;
        public int YearMade { get; set; }

        public string DriverName { get; set; } = string.Empty;
        public string DriverLicense { get; set; } = string.Empty;
        public string DriverContact { get; set; } = string.Empty;
    }
}
