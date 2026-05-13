using Backend.Data.Entities;

namespace Backend.Services
{
    /// <summary>
    /// Interface for order processing service with secure retrieval logic.
    /// </summary>
    public interface IOrderService
    {
        /// <summary>
        /// Finalizes an order transactionally from cart items.
        /// </summary>
        /// <param name="userId">The user ID.</param>
        /// <param name="userEmail">The user email.</param>
        /// <param name="paypalTransactionId">The optional PayPal transaction ID.</param>
        /// <returns>The created Order.</returns>
        Task<Order> CompleteOrderAsync(int userId, string userEmail, string? paypalTransactionId = null);

        /// <summary>
        /// Retrieves orders with role-based filtering applied in the service layer.
        /// Administrators bypass the filter, while standard users see only their own orders.
        /// </summary>
        /// <param name="userId">The authenticated user's ID.</param>
        /// <param name="userRole">The authenticated user's role (e.g., "Admin", "User").</param>
        /// <returns>A collection of orders.</returns>
        Task<IEnumerable<Order>> GetOrdersAsync(int userId, string userRole);

        /// <summary>
        /// Retrieves a specific order by ID with role-based security check.
        /// </summary>
        /// <param name="orderId">The order ID.</param>
        /// <param name="userId">The authenticated user's ID.</param>
        /// <param name="userRole">The authenticated user's role.</param>
        /// <returns>The order with items included if found and authorized; otherwise null.</returns>
        Task<Order?> GetOrderByIdAsync(int orderId, int userId, string userRole);
    }
}
