namespace Backend.Models
{
    /// <summary>
    /// Request model for finalizing a PayPal payment.
    /// </summary>
    public class FinalizePaymentRequest
    {
        /// <summary>
        /// The unique Order ID returned by PayPal after authorization.
        /// </summary>
        public string PaypalOrderId { get; set; } = string.Empty;
    }

    /// <summary>
    /// Response model for payment processing status.
    /// </summary>
    public class PaymentResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public int? OrderId { get; set; }
    }
}
