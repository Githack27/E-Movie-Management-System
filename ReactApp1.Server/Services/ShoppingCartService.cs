using Backend.Data;
using Backend.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public class ShoppingCartService : IShoppingCartService
{
    private readonly ShoppingCartDbContext _context;

    public ShoppingCartService(ShoppingCartDbContext context)
    {
        _context = context;
    }

    private IQueryable<CartItem> GetCartQuery(string? cartId, int? userId)
    {
        if (userId.HasValue)
        {
            return _context.CartItems
                .Where(c => c.UserId == userId.Value);
        }
        else if (!string.IsNullOrEmpty(cartId))
        {
            return _context.CartItems
                .Where(c => c.CartId == cartId);
        }
        
        // Return empty if neither is provided
        return _context.CartItems.Where(c => false);
    }

    public async Task<List<CartItem>> GetCartItemsAsync(string? cartId, int? userId)
    {
        return await GetCartQuery(cartId, userId)
            .Include(c => c.Movie)
            .OrderByDescending(c => c.DateCreated)
            .ToListAsync();
    }

    public async Task AddToCartAsync(int movieId, int quantity, string? cartId, int? userId)
    {
        if (quantity <= 0) return;

        // Try to find if item already exists in cart
        var existingItem = await GetCartQuery(cartId, userId)
            .FirstOrDefaultAsync(c => c.MovieId == movieId);

        if (existingItem != null)
        {
            existingItem.Quantity += quantity;
        }
        else
        {
            var cartItem = new CartItem
            {
                MovieId = movieId,
                Quantity = quantity,
                CartId = cartId,
                UserId = userId,
                DateCreated = DateTime.UtcNow
            };
            _context.CartItems.Add(cartItem);
        }

        await _context.SaveChangesAsync();
    }

    public async Task UpdateCartItemQuantityAsync(int cartItemId, int quantity, string? cartId, int? userId)
    {
        var cartItem = await GetCartQuery(cartId, userId)
            .FirstOrDefaultAsync(c => c.Id == cartItemId);

        if (cartItem != null)
        {
            if (quantity <= 0)
            {
                _context.CartItems.Remove(cartItem);
            }
            else
            {
                cartItem.Quantity = quantity;
            }
            await _context.SaveChangesAsync();
        }
    }

    public async Task RemoveFromCartAsync(int cartItemId, string? cartId, int? userId)
    {
        var cartItem = await GetCartQuery(cartId, userId)
            .FirstOrDefaultAsync(c => c.Id == cartItemId);

        if (cartItem != null)
        {
            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();
        }
    }

    public async Task ClearCartAsync(string? cartId, int? userId)
    {
        var cartItems = await GetCartQuery(cartId, userId).ToListAsync();
        _context.CartItems.RemoveRange(cartItems);
        await _context.SaveChangesAsync();
    }

    public async Task MergeCartAsync(string cartId, int userId)
    {
        if (string.IsNullOrEmpty(cartId)) return;

        // Get items from guest cart
        var guestCartItems = await _context.CartItems
            .Where(c => c.CartId == cartId && c.UserId == null)
            .ToListAsync();

        if (guestCartItems.Any())
        {
            foreach (var guestItem in guestCartItems)
            {
                // Check if user already has this item in their cart
                var userItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.MovieId == guestItem.MovieId);

                if (userItem != null)
                {
                    // Merge quantities
                    userItem.Quantity += guestItem.Quantity;
                    _context.CartItems.Remove(guestItem);
                }
                else
                {
                    // Convert guest item to user item
                    guestItem.UserId = userId;
                    guestItem.CartId = null; // Optionally clear guest cartId
                }
            }

            await _context.SaveChangesAsync();
        }
    }

    public async Task<int> GetCartItemCountAsync(string? cartId, int? userId)
    {
        return await GetCartQuery(cartId, userId).SumAsync(c => c.Quantity);
    }

    public async Task<double> GetCartTotalAsync(string? cartId, int? userId)
    {
        return await GetCartQuery(cartId, userId)
            .Include(c => c.Movie)
            .SumAsync(c => (double)c.Quantity * (double)c.Movie.Price);
    }
}
