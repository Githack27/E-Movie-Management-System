using System.Security.Claims;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers
{
    /// <summary>
    /// Controller for handling payment-related operations, including PayPal order finalization.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PaymentController : ControllerBase
    {
        private readonly IPaypalService _paypalService;
        private readonly ILogger<PaymentController> _logger;

        public PaymentController(IPaypalService paypalService, ILogger<PaymentController> logger)
        {
            _paypalService = paypalService;
            _logger = logger;
        }

        /// <summary>
        /// Finalizes a PayPal payment by verifying it with PayPal and completing the order locally.
        /// </summary>
        /// <param name="request">The payment finalization request.</param>
        /// <returns>A response indicating success or failure.</returns>
        [HttpPost("finalize")]
        public async Task<ActionResult<PaymentResponse>> FinalizePayment([FromBody] FinalizePaymentRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.PaypalOrderId))
            {
                return BadRequest(new PaymentResponse { Success = false, Message = "PayPal Order ID is required." });
            }

            // Extract user info from claims
            var userIdString = User.FindFirst("userId")?.Value;
            var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

            if (userIdString == null || userEmail == null || !int.TryParse(userIdString, out int userId))
            {
                _logger.LogWarning("Payment finalization failed: User context is missing or invalid.");
                return Unauthorized(new PaymentResponse { Success = false, Message = "User authentication context is invalid." });
            }

            _logger.LogInformation("Processing payment finalization for User {UserId}, PayPal Order {PaypalOrderId}", userId, request.PaypalOrderId);

            var order = await _paypalService.AuthorizeAndCompleteOrderAsync(request.PaypalOrderId, userId, userEmail);

            if (order != null)
            {
                _logger.LogInformation("Order {OrderId} successfully finalized after PayPal authorization.", order.Id);
                return Ok(new PaymentResponse 
                { 
                    Success = true, 
                    Message = "Payment authorized and order finalized successfully.",
                    OrderId = order.Id
                });
            }

            _logger.LogWarning("Failed to authorize PayPal order {PaypalOrderId} or finalize order for User {UserId}.", request.PaypalOrderId, userId);
            return BadRequest(new PaymentResponse 
            { 
                Success = false, 
                Message = "PayPal transaction verification failed or the order could not be finalized." 
            });
        }
    }
}
