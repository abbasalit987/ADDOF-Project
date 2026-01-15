using Azure.Core;
using Azure.Identity;
using System.Net.Http.Headers;
using System.Text.Json;
using AccessReviewBackend.Models;

namespace AccessReviewBackend.Services
{
    public class GraphService
    {
        private readonly SetupConfig _cfg;
        private readonly HttpClient _http;
        private bool _isAuthenticated = false;

        public GraphService(SetupConfig cfg)
        {
            _cfg = cfg ?? throw new ArgumentNullException(nameof(cfg));
            _http = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };
        }

      
        private async Task AuthenticateAsync()
        {
            if (_isAuthenticated) return;

            var tenantId = _cfg.AzureAd.TenantId;
            var clientId = _cfg.AzureAd.ClientId;
            var clientSecret = _cfg.AzureAd.ClientSecret;

            if (string.IsNullOrEmpty(tenantId) ||
                string.IsNullOrEmpty(clientId) ||
                string.IsNullOrEmpty(clientSecret))
            {
                throw new Exception("Azure AD configuration is missing");
            }

            var credential = new ClientSecretCredential(
                tenantId,
                clientId,
                clientSecret
            );

            var token = await credential.GetTokenAsync(
                new TokenRequestContext(
                    new[] { "https://graph.microsoft.com/.default" })
            );

            _http.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", token.Token);

            _isAuthenticated = true;
        }


        public async Task<List<GraphUser>> GetGroupMembersAsync()
        {
            await AuthenticateAsync();

            string groupId = _cfg.Graph.HrGroupId;
            if (string.IsNullOrEmpty(groupId))
                throw new Exception("Graph:HrGroupId is missing");

            string url =
                $"https://graph.microsoft.com/v1.0/groups/{groupId}/members" +
                "?$select=id,userPrincipalName,employeeId";

            return await FetchUsers(url);
        }

        public async Task<List<GraphUser>> GetAllEntraUsersAsync()
        {
            await AuthenticateAsync();

            string url =
                "https://graph.microsoft.com/v1.0/users" +
                "?$select=id,userPrincipalName,employeeId";

            return await FetchUsers(url);
        }

        public async Task<GraphUser?> FindUserByEmployeeIdAsync(string employeeId)
        {
            await AuthenticateAsync();

            if (string.IsNullOrWhiteSpace(employeeId))
                return null;

            string url =
                "https://graph.microsoft.com/v1.0/users" +
                $"?$filter=employeeId eq '{employeeId}'" +
                "&$select=id,userPrincipalName,employeeId";

            var users = await FetchUsers(url);
            return users.FirstOrDefault();
        }

        public async Task<string?> GetManagerEmailAsync(string userId)
        {
            await AuthenticateAsync();

            var res = await _http.GetAsync(
                $"https://graph.microsoft.com/v1.0/users/{userId}/manager" +
                "?$select=userPrincipalName");

            if (!res.IsSuccessStatusCode)
                return null;

            var json = await res.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);

            return doc.RootElement
                .TryGetProperty("userPrincipalName", out var upn)
                ? upn.GetString()
                : null;
        }

        private async Task<List<GraphUser>> FetchUsers(string url)
        {
            var users = new List<GraphUser>();

            while (!string.IsNullOrEmpty(url))
            {
                var res = await _http.GetAsync(url);
                res.EnsureSuccessStatusCode();

                var json = await res.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(json);

                foreach (var u in doc.RootElement
                    .GetProperty("value")
                    .EnumerateArray())
                {
                    users.Add(new GraphUser
                    {
                        Id = u.GetProperty("id").GetString(),
                        Email = u.GetProperty("userPrincipalName").GetString(),
                        EmployeeId = u.TryGetProperty("employeeId", out var emp)
                            ? emp.GetString()
                            : null
                    });
                }

                url = doc.RootElement
                    .TryGetProperty("@odata.nextLink", out var next)
                    ? next.GetString()
                    : null;
            }

            return users;
        }
    }
}
