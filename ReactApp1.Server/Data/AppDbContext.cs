using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Backend.Models;
using Backend.Data.Entities;

namespace Backend.Data;

public class AppDbContext : IdentityDbContext<User, IdentityRole<int>, int>
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Actor> Actors { get; set; }
    public DbSet<Movie> Movies { get; set; }
    public DbSet<Actor_Movie> Actors_Movies { get; set; }
    public DbSet<Cinema> Cinemas { get; set; }
    public DbSet<Producer> Producers { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<CartItem> CartItems { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Actor_Movie>().HasKey(am => new
        {
            am.ActorId,
            am.MovieId
        });

        // Many-to-many relationship: Actor and Movie through Actor_Movie
        modelBuilder.Entity<Actor_Movie>()
            .HasOne(am => am.Movie)
            .WithMany(m => m.Actors_Movies)
            .HasForeignKey(am => am.MovieId);

        modelBuilder.Entity<Actor_Movie>()
            .HasOne(am => am.Actor)
            .WithMany(a => a.Actors_Movies)
            .HasForeignKey(am => am.ActorId);

        // One-to-many relationship: Cinema and Movie
        modelBuilder.Entity<Movie>()
            .HasOne(m => m.Cinema)
            .WithMany(c => c.Movies)
            .HasForeignKey(m => m.CinemaId);

        // One-to-many relationship: Producer and Movie
        modelBuilder.Entity<Movie>()
            .HasOne(m => m.Producer)
            .WithMany(p => p.Movies)
            .HasForeignKey(m => m.ProducerId);

        // Order relationships
        modelBuilder.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany()
            .HasForeignKey(o => o.UserId);

        modelBuilder.Entity<OrderItem>()
            .HasOne(oi => oi.Order)
            .WithMany(o => o.OrderItems)
            .HasForeignKey(oi => oi.OrderId);

        modelBuilder.Entity<OrderItem>()
            .HasOne(oi => oi.Movie)
            .WithMany()
            .HasForeignKey(oi => oi.MovieId);

        modelBuilder.Entity<CartItem>().ToTable("CartItems");

        base.OnModelCreating(modelBuilder);
    }
}
