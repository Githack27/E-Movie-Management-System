using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Backend.Services;
using Backend.Data.Entities;

namespace Backend.Controllers
{
    /// <summary>
    /// Secure controller for managing orders.
    /// Access control is implemented both at the controller and service layers.
    /// </summary>
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        /// <summary>
        /// Finalizes the current user's shopping cart into a complete order.
        /// </summary>
        /// <returns>A 201 Created response with the order summary.</returns>
        [HttpPost("CompleteOrder")]
        public async Task<IActionResult> CompleteOrder()
        {
            // Extract user identity from token
            var userIdString = User.FindFirstValue("userId");
            var userEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue(JwtRegisteredClaimNames.Email);

            if (string.IsNullOrEmpty(userIdString))
            {
                return Unauthorized(new { Message = "User ID missing from authentication token." });
            }

            if (string.IsNullOrEmpty(userEmail))
            {
                 // Fallback: search for sub claim if email claim is not directly found
                 userEmail = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
            }

            if (string.IsNullOrEmpty(userEmail))
            {
                return Unauthorized(new { Message = "User email missing from authentication token." });
            }

            if (!int.TryParse(userIdString, out int userId))
            {
                return BadRequest(new { Message = "Invalid user identity format." });
            }

            try
            {
                // Invoke service to finalize purchase transaction
                var order = await _orderService.CompleteOrderAsync(userId, userEmail);
                
                // Prepare a slim summary for the response
                var orderSummary = new
                {
                    OrderConfirmationId = order.Id,
                    OrderDate = order.OrderDate,
                    TotalPrice = order.TotalPrice,
                    Items = order.OrderItems.Select(oi => new
                    {
                        oi.MovieId,
                        oi.MovieName,
                        oi.Quantity,
                        oi.Price
                    }).ToList()
                };

                // Return 201 Created with the location of the resource
                return CreatedAtAction(nameof(GetOrderById), new { id = order.Id }, orderSummary);
            }
            catch (InvalidOperationException ex)
            {
                // Typically occurs for empty carts
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "An unexpected error occurred while processing your order.", Error = ex.Message });
            }
        }

        /// <summary>
        /// Retrieves a specific order by ID with secure role-based access.
        /// </summary>
        /// <param name="id">The Order ID.</param>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            // Extract identity and role context
            var userIdString = User.FindFirstValue("userId");
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            // Determine role to pass into service layer for filtering
            var userRole = User.IsInRole("Admin") ? "Admin" : "User";

            // Service layer implements PostgreSQL query-level security
            var order = await _orderService.GetOrderByIdAsync(id, userId, userRole);
            
            if (order == null)
            {
                // Returns NotFound to avoid disclosing order existence if unauthorized
                return NotFound(new { Message = $"Order with ID {id} not found." });
            }

            return Ok(order);
        }

        /// <summary>
        /// Retrieves orders based on user permissions.
        /// Standard users receive only their own orders; Administrators bypass this filter.
        /// </summary>
        [HttpGet("OrderHistory")]
        public async Task<IActionResult> GetOrderHistory()
        {
            // Extract identity and role context
            var userIdString = User.FindFirstValue("userId");
            if (string.IsNullOrEmpty(userIdString) || !int.TryParse(userIdString, out int userId))
            {
                return Unauthorized();
            }

            // Determine role context
            var userRole = User.IsInRole("Admin") ? "Admin" : "User";

            // Service layer applies query filters based on the role
            var orders = await _orderService.GetOrdersAsync(userId, userRole);
            
            return Ok(orders);
        }
    }
}
