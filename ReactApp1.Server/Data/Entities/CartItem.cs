using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Data.Entities;

public class CartItem
{
    [Key]
    public int Id { get; set; }

    public int MovieId { get; set; }
    
    [ForeignKey("MovieId")]
    public Movie Movie { get; set; } = null!;

    public int Quantity { get; set; }

    // For Guest Users: typically a unique string stored on the client side (e.g. in LocalStorage or Cookie)
    public string? CartId { get; set; }

    // For Authenticated Users
    public int? UserId { get; set; }
    
    public DateTime DateCreated { get; set; } = DateTime.UtcNow;
}
