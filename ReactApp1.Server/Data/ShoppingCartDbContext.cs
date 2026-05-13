using Microsoft.EntityFrameworkCore;
using Backend.Data.Entities;

namespace Backend.Data;

public class ShoppingCartDbContext : DbContext
{
    public ShoppingCartDbContext(DbContextOptions<ShoppingCartDbContext> options)
        : base(options)
    {
    }

    public DbSet<CartItem> CartItems { get; set; }
    
    // We reference Movie in CartItem, so EF needs to know about it. 
    // However, if we don't need to query Movies directly from this context, 
    // we can just define the entity without a DbSet if necessary, 
    // but having the DbSet is generally safer.
    public DbSet<Movie> Movies { get; set; }
    public DbSet<Cinema> Cinemas { get; set; }
    public DbSet<Producer> Producers { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Define CartItem indexes
        modelBuilder.Entity<CartItem>()
            .HasIndex(c => c.CartId);
            
        modelBuilder.Entity<CartItem>()
            .HasIndex(c => c.UserId);

        // Ensure Movie properties are mapped if needed, though they should be 
        // consistent across contexts sharing the same database.
        modelBuilder.Entity<Movie>().ToTable("Movies"); 
        modelBuilder.Entity<Cinema>().ToTable("Cinemas"); 
        modelBuilder.Entity<Producer>().ToTable("Producers"); 
        modelBuilder.Entity<CartItem>().ToTable("CartItems");
    }
}
