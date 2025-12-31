using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public class RouteStop
    {
        [Key]
        public int StopId { get; set; }

        public int RouteId { get; set; }
        // public Route Route { get; set; } = null!; // Optional navigation

        public string StopName { get; set; } = string.Empty;
        public string PickupTime { get; set; } = string.Empty; // Store as string "11:00 AM" for simplicity
        public decimal Distance { get; set; } // km
        public int Order { get; set; } // To maintain sequence
    }
}
