namespace Backend.Services
{
    /// <summary>
    /// Service for PayPal transaction authorization and order finalization.
    /// </summary>
    public interface IPaypalService
    {
        /// <summary>
        /// Authorizes a PayPal transaction by its order ID and finalizes the order in the local system.
        /// </summary>
        /// <param name="paypalOrderId">The PayPal-provided Order ID.</param>
        /// <param name="userId">The ID of the user performing the transaction.</param>
        /// <param name="userEmail">The email of the user.</param>
        /// <returns>The created Order if the transaction was valid and finalized, null otherwise.</returns>
        Task<Backend.Data.Entities.Order?> AuthorizeAndCompleteOrderAsync(string paypalOrderId, int userId, string userEmail);
    }
}
