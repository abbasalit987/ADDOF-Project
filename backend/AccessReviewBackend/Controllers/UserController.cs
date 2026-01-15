using Microsoft.AspNetCore.Mvc;
using AccessReviewBackend.Services;
using Microsoft.Extensions.Logging;
using System.Net;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class UserController : ControllerBase
    {
        private readonly GraphRoleService _graphRoleService;
        private readonly ILogger<UserController> _logger;

        public UserController(GraphRoleService graphRoleService, ILogger<UserController> logger)
        {
            _graphRoleService = graphRoleService;
            _logger = logger;
        }

        [HttpGet("role")]
        public async Task<IActionResult> GetUserRole([FromQuery] string oid)
        {
            try
            {
                _logger.LogInformation($"API: Received role request for OID: {oid}");

                if (string.IsNullOrEmpty(oid))
                {
                    _logger.LogWarning("API: OID parameter is missing");
                    return BadRequest(new { error = "OID parameter is required" });
                }

                var role = await _graphRoleService.ResolveUserRoleAsync(oid);

                _logger.LogInformation($"API: Role resolved: {role}");

               
                return Ok(new { role });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"API: Error getting role for user {oid}");
                return StatusCode((int)HttpStatusCode.InternalServerError,
                    new { error = "Internal server error", details = ex.Message });
            }
        }
    }
}