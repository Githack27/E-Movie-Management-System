using Backend.Data.Entities;

namespace Backend.Services;

public interface IShoppingCartService
{
    Task<List<CartItem>> GetCartItemsAsync(string? cartId, int? userId);
    Task AddToCartAsync(int movieId, int quantity, string? cartId, int? userId);
    Task UpdateCartItemQuantityAsync(int cartItemId, int quantity, string? cartId, int? userId);
    Task RemoveFromCartAsync(int cartItemId, string? cartId, int? userId);
    Task ClearCartAsync(string? cartId, int? userId);
    Task MergeCartAsync(string cartId, int userId);
    Task<int> GetCartItemCountAsync(string? cartId, int? userId);
    Task<double> GetCartTotalAsync(string? cartId, int? userId);
}
