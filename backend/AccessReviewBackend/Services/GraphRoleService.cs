using Azure.Identity;
using Microsoft.Graph;
using Microsoft.Graph.Models;
using Microsoft.Extensions.Logging;

namespace AccessReviewBackend.Services
{
    public class GraphRoleService
    {
        private readonly GraphServiceClient _graph;
        private readonly ILogger<GraphRoleService> _logger;

        private readonly RuntimeConfigService _runtime;

        public GraphRoleService(
            RuntimeConfigService runtime,
            ILogger<GraphRoleService> logger)
        {
            _runtime = runtime;
            _logger = logger;

            var ad = runtime.Config.AzureAd;

            var credential = new ClientSecretCredential(
                ad.TenantId,
                ad.ClientId,
                ad.ClientSecret
            );

            _graph = new GraphServiceClient(credential);
        }

        public async Task<string> ResolveUserRoleAsync(string userObjectId)
        {
            _logger.LogInformation("Resolving role for user {UserObjectId}", userObjectId);


            try
            {
                var graphCfg = _runtime.Config.Graph;

                var userGroups = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

              
                var page = await _graph.Users[userObjectId]
                    .MemberOf
                    .GetAsync();

                while (page != null)
                {
                    foreach (var directoryObject in page.Value)
                    {
                        if (directoryObject is Group group && !string.IsNullOrEmpty(group.Id))
                        {
                            userGroups.Add(group.Id);
                        }
                    }

                    if (page.OdataNextLink == null)
                        break;

                    page = await _graph.Users[userObjectId]
                        .MemberOf
                        .WithUrl(page.OdataNextLink)
                        .GetAsync();
                }

                _logger.LogInformation("User is member of {Count} groups", userGroups.Count);
                _logger.LogInformation("CONFIG ITAdmin: " + graphCfg.ITAdmin);
                _logger.LogInformation("CONFIG SecurityAdmin: " + graphCfg.SecurityAdmin);
                _logger.LogInformation("CONFIG ApplicationAdmin: " + graphCfg.ApplicationAdmin);
                _logger.LogInformation("CONFIG BusinessAdmin: " + graphCfg.BusinessAdmin);

                _logger.LogInformation("USER GROUPS: " + string.Join(",", userGroups));


                if (userGroups.Contains(graphCfg.SecurityAdmin))
                    return "Security";

                if (userGroups.Contains(graphCfg.ITAdmin))
                    return "ITAdmin";

                if (userGroups.Contains(graphCfg.ApplicationAdmin))
                    return "Admin";

                if (userGroups.Contains(graphCfg.BusinessAdmin))
                    return "Business";

                _logger.LogWarning("User {UserObjectId} not in any authorized group", userObjectId);
                return "Unauthorized";
            }
            catch (ServiceException ex)
            {
                _logger.LogError(ex, "Microsoft Graph error while resolving role");
                return "Unauthorized";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error while resolving role");
                return "Unauthorized";
            }
        }
    }
}
