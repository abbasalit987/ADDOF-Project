using AccessReviewBackend.Models;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/setup")]
    public class SetupController : ControllerBase
    {
        private const string ConfigFile = "data.json";

        [HttpGet("status")]
        public IActionResult Status()
        {
            return Ok(new
            {
                configured = System.IO.File.Exists(ConfigFile)
            });
        }

        [HttpPost]
        public IActionResult SaveConfig([FromBody] SetupConfig config)
        {
            var json = JsonSerializer.Serialize(config);
            var encrypted = CryptoHelper.Encrypt(json);

            System.IO.File.WriteAllText(ConfigFile, encrypted);

            return Ok(new { message = "Configuration saved" });
        }

        [HttpGet]
        public IActionResult GetConfig()
        {
            if (!System.IO.File.Exists(ConfigFile))
                return NotFound(new { message = "Configuration not found" });

            var encrypted = System.IO.File.ReadAllText(ConfigFile);
            var json = CryptoHelper.Decrypt(encrypted);

            var config = JsonSerializer.Deserialize<SetupConfig>(json);

            return Ok(config);
        }


        [HttpPut]
        public IActionResult UpdateConfig([FromBody] SetupConfig config)
        {
            var json = JsonSerializer.Serialize(config);
            var encrypted = CryptoHelper.Encrypt(json);

            System.IO.File.WriteAllText(ConfigFile, encrypted);

            return Ok(new { message = "Configuration updated" });
        }


    }
}
