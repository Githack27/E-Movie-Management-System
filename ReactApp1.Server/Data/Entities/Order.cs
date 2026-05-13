using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Backend.Models;

namespace Backend.Data.Entities
{
    public class Order
    {
        [Key]
        public int Id { get; set; }

        public string Email { get; set; }

        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public User User { get; set; }

        public DateTime OrderDate { get; set; } = DateTime.UtcNow;

        public double TotalPrice { get; set; }

        public string Status { get; set; } = "Pending";

        public string? PaypalTransactionId { get; set; }

        public List<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}