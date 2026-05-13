using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Data.Entities;

namespace Backend.Services
{
    /// <summary>
    /// Implementation of secure order processing and retrieval logic.
    /// Filters are applied at the database query level based on user role and ID.
    /// </summary>
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;

        public OrderService(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Finalizes an order transactionally from cart items and updates the status to Completed.
        /// </summary>
        public async Task<Order> CompleteOrderAsync(int userId, string userEmail, string? paypalTransactionId = null)
        {
            // Resilient transaction execution
            var strategy = _context.Database.CreateExecutionStrategy();
            
            return await strategy.ExecuteAsync(async () =>
            {
                using var transaction = await _context.Database.BeginTransactionAsync();
                try
                {
                    // 1) Retrieve items from user's shopping cart with included movie data
                    var cartItems = await _context.CartItems
                        .Where(n => n.UserId == userId)
                        .Include(n => n.Movie)
                        .ToListAsync();

                    if (cartItems == null || !cartItems.Any())
                    {
                        throw new InvalidOperationException("Cannot complete order: Shopping cart is empty.");
                    }

                    // 2) Calculate order total from current cart state
                    double totalPrice = cartItems.Sum(item => item.Quantity * item.Movie.Price);

                    // 3) Create Order record
                    var order = new Order
                    {                    
                        UserId = userId,
                        Email = userEmail,
                        OrderDate = DateTime.UtcNow,
                        TotalPrice = totalPrice,
                        Status = "Completed",
                        PaypalTransactionId = paypalTransactionId,
                        OrderItems = new List<OrderItem>()
                    };

                    _context.Orders.Add(order);
                    await _context.SaveChangesAsync();

                    // 4) Map cart items to order items, capturing current movie price and name
                    foreach (var item in cartItems)
                    {
                        var orderItem = new OrderItem
                        {                        
                            OrderId = order.Id,
                            MovieId = item.MovieId,
                            Quantity = item.Quantity,
                            Price = item.Movie.Price,
                            MovieName = item.Movie.Name
                        };
                        _context.OrderItems.Add(orderItem);
                    }
                    await _context.SaveChangesAsync();

                    // 5) Clear the shopping cart for this user
                    _context.CartItems.RemoveRange(cartItems);
                    await _context.SaveChangesAsync();

                    await transaction.CommitAsync();
                    return order;
                }
                catch (Exception)
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            });
        }

        /// <summary>
        /// Retrieves orders with role-based filtering applied directly in the query.
        /// Standard users see only their own, while Administrators see all records.
        /// </summary>
        public async Task<IEnumerable<Order>> GetOrdersAsync(int userId, string userRole)
        {
            var query = _context.Orders
                .Include(n => n.OrderItems)
                .ThenInclude(n => n.Movie)
                .AsQueryable();

            // Role-based filtering logic
            if (userRole != "Admin")
            {
                // Standard users see only their own orders
                query = query.Where(n => n.UserId == userId);
            }

            return await query
                .OrderByDescending(n => n.OrderDate)
                .ToListAsync();
        }

        /// <summary>
        /// Retrieves a specific order by ID with secure authorization check.
        /// </summary>
        public async Task<Order?> GetOrderByIdAsync(int orderId, int userId, string userRole)
        {
            var order = await _context.Orders
                .Include(n => n.OrderItems)
                .ThenInclude(n => n.Movie)
                .FirstOrDefaultAsync(n => n.Id == orderId);

            if (order == null) return null;

            // Role-based security logic: forbid access if the user is not an Admin and does not own the order
            if (userRole != "Admin" && order.UserId != userId)
            {
                return null; // The service layer prevents unauthorized retrieval
            }

            return order;
        }
    }
}
