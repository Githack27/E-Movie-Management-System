using Backend.Services;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Backend.Data.Entities;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShoppingCartController : ControllerBase
{
    private readonly IShoppingCartService _cartService;

    public ShoppingCartController(IShoppingCartService cartService)
    {
        _cartService = cartService;
    }

    private int? GetUserId()
    {
        var userIdClaim = User.FindFirst("userId")?.Value;
        if (int.TryParse(userIdClaim, out var userId))
        {
            return userId;
        }
        return null;
    }

    private string? GetCartId()
    {
        return Request.Headers["X-Cart-Id"].ToString();
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var userId = GetUserId();
        var cartId = GetCartId();
        
        var items = await _cartService.GetCartItemsAsync(cartId, userId);
        var total = await _cartService.GetCartTotalAsync(cartId, userId);
        var count = await _cartService.GetCartItemCountAsync(cartId, userId);

        return Ok(new { items, total, count });
    }

    [HttpPost("add")]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartRequest request)
    {
        await _cartService.AddToCartAsync(request.MovieId, request.Quantity, GetCartId(), GetUserId());
        return Ok(new { message = "Item added to cart" });
    }

    [HttpPut("update/{id}")]
    public async Task<IActionResult> UpdateQuantity(int id, [FromBody] UpdateQuantityRequest request)
    {
        await _cartService.UpdateCartItemQuantityAsync(id, request.Quantity, GetCartId(), GetUserId());
        return Ok(new { message = "Cart item updated" });
    }

    [HttpDelete("remove/{id}")]
    public async Task<IActionResult> RemoveFromCart(int id)
    {
        await _cartService.RemoveFromCartAsync(id, GetCartId(), GetUserId());
        return Ok(new { message = "Item removed from cart" });
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        await _cartService.ClearCartAsync(GetCartId(), GetUserId());
        return Ok(new { message = "Cart cleared" });
    }

    [HttpPost("merge")]
    public async Task<IActionResult> MergeCart()
    {
        var userId = GetUserId();
        var cartId = GetCartId();

        if (userId.HasValue && !string.IsNullOrEmpty(cartId))
        {
            await _cartService.MergeCartAsync(cartId, userId.Value);
            return Ok(new { message = "Cart merged successfully" });
        }

        return BadRequest(new { message = "Cannot merge: Missing user identity or guest cart ID" });
    }
}

public class AddToCartRequest
{
    public int MovieId { get; set; }
    public int Quantity { get; set; }
}

public class UpdateQuantityRequest
{
    public int Quantity { get; set; }
}
