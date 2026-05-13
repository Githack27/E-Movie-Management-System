using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Backend.Data.Entities;
using Microsoft.Extensions.Configuration;

namespace Backend.Services
{
    /// <summary>
    /// Implements the PayPal authorization logic and finalizes the order process.
    /// Verifies transaction validity using the PayPal API.
    /// </summary>
    public class PaypalService : IPaypalService
    {
        private readonly IConfiguration _config;
        private readonly HttpClient _httpClient;
        private readonly IOrderService _orderService;
        private readonly string _baseUrl;

        public PaypalService(IConfiguration config, HttpClient httpClient, IOrderService orderService)
        {
            _config = config;
            _httpClient = httpClient;
            _orderService = orderService;
            _baseUrl = _config["PayPal:Environment"] == "Live"
                ? "https://api-m.paypal.com"
                : "https://api-m.sandbox.paypal.com";
        }

        /// <summary>
        /// Authenticates with PayPal using Client ID and Secret to get an access token.
        /// </summary>
        private async Task<string> GetAccessTokenAsync()
        {
            var clientId = _config["PayPal:ClientId"];
            var secret = _config["PayPal:Secret"];
            var authHeader = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{clientId}:{secret}"));

            var request = new HttpRequestMessage(HttpMethod.Post, $"{_baseUrl}/v1/oauth2/token")
            {
                Content = new FormUrlEncodedContent(new Dictionary<string, string>
                {
                    { "grant_type", "client_credentials" }
                })
            };
            request.Headers.Authorization = new AuthenticationHeaderValue("Basic", authHeader);

            var response = await _httpClient.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                throw new InvalidOperationException("Failed to authenticate with PayPal.");
            }

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.GetProperty("access_token").GetString();
        }

        /// <summary>
        /// Verifies transaction validity using PayPal API and finalizes order.
        /// </summary>
        public async Task<Order?> AuthorizeAndCompleteOrderAsync(string paypalOrderId, int userId, string userEmail)
        {
            try
            {
                var accessToken = await GetAccessTokenAsync();

                // 1) Verify the order with PayPal API
                var request = new HttpRequestMessage(HttpMethod.Get, $"{_baseUrl}/v2/checkout/orders/{paypalOrderId}");
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                var response = await _httpClient.SendAsync(request);
                if (!response.IsSuccessStatusCode)
                {
                    return null;
                }

                var json = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(json);
                var status = doc.RootElement.GetProperty("status").GetString();

                // 2) Check if order is 'COMPLETED' or 'APPROVED' (depending on frontend flow)
                if (status == "COMPLETED" || status == "APPROVED")
                {
                    // 3) Finalize order in the local system using existing service logic
                    var localOrder = await _orderService.CompleteOrderAsync(userId, userEmail, paypalOrderId);
                    return localOrder;
                }

                return null;
            }
            catch (Exception)
            {
                // Handle or log exceptions
                return null;
            }
        }
    }
}
