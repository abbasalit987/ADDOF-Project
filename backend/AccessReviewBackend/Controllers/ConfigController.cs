using Microsoft.AspNetCore.Mvc;
using AccessReviewBackend.Services;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/config")]
    public class ConfigController : ControllerBase
    {
        private readonly RuntimeConfigService _runtime;

        public ConfigController(RuntimeConfigService runtime)
        {
            _runtime = runtime;
        }

        [HttpGet("auth")]
        public IActionResult GetAuth()
        {
            var ad = _runtime.Config.AzureAd;

            return Ok(new
            {
                clientId = ad.ClientId,
                tenantId = ad.TenantId
            });
        }
    }
}
