using Microsoft.AspNetCore.Identity;

namespace Backend.Models;

public class User : IdentityUser<int>
{
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
