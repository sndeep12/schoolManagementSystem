using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolSys.API.Entities
{
    public class Route
    {
        [Key]
        public int RouteId { get; set; }

        public string Title { get; set; } = string.Empty;

        public int VehicleId { get; set; }
        public Vehicle Vehicle { get; set; } = null!;

        public ICollection<RouteStop> Stops { get; set; } = new List<RouteStop>();
    }
}
