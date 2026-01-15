using Microsoft.AspNetCore.Mvc;
using AccessReviewBackend.Models;
using AccessReviewBackend.Services;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AccessReviewController : ControllerBase
    {
        private readonly AzureDataLakeService _lake;

        public AccessReviewController(AzureDataLakeService lake)
        {
            _lake = lake;
        }

       
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _lake.GetUsersAsync();
            return Ok(users);
        }
        [HttpGet("fetch-odbc")]
        public async Task<IActionResult> FetchOdbcData()
        {
            try
            {
                using var client = new HttpClient();
                var response = await client.GetAsync("http://40.121.214.17/api/odbc");
                var body = await response.Content.ReadAsStringAsync();

                return Content(body, "application/json");
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
      
        [HttpGet("applications")]
        public async Task<IActionResult> GetApplications([FromQuery] string? userEmail)
        {
            var apps = await _lake.GetApplicationsAsync();

            if (string.IsNullOrWhiteSpace(userEmail))
                return Ok(apps);

            var users = await _lake.GetUsersAsync();

            var user = users.FirstOrDefault(u =>
                u.Email.Equals(userEmail, StringComparison.OrdinalIgnoreCase));

            if (user == null)
                return Ok(new List<ApplicationModel>());

            string role = user.Role?.Trim().ToLower() ?? "";

            if (role.Contains("security"))
                return Ok(apps);

            if (role == "admin")
            {
                return Ok(apps.Where(a =>
                    !string.IsNullOrWhiteSpace(a.Reviewer) &&
                    a.Reviewer.Equals(userEmail, StringComparison.OrdinalIgnoreCase))
                .ToList());
            }

            if (role == "business")
            {
                return Ok(apps.Where(a =>
                    !string.IsNullOrWhiteSpace(a.BusinessReviewer) &&
                    a.BusinessReviewer.Equals(userEmail, StringComparison.OrdinalIgnoreCase))
                .ToList());
            }

            if (role == "itadmin")
            {
                return Ok(apps.Where(a =>
                    !string.IsNullOrWhiteSpace(a.ITAdminReviewer) &&
                    a.ITAdminReviewer.Equals(userEmail, StringComparison.OrdinalIgnoreCase))
                .ToList());
            }

            return Ok(new List<ApplicationModel>());
        }

        // =====================================================
        // 🔹 CREATE ACCESS REVIEW (LOGGED)
        // =====================================================
        [HttpPost("applications")]
        public async Task<IActionResult> CreateApplication(
            [FromBody] ApplicationModel request,
            [FromQuery] string? performedBy)
        {
            if (string.IsNullOrWhiteSpace(request.ApplicationName))
                return BadRequest(new { message = "Application Name is required" });

            var apps = await _lake.GetApplicationsAsync();

            if (apps.Any(a =>
                a.ApplicationName.Equals(request.ApplicationName, StringComparison.OrdinalIgnoreCase)))
            {
                return Conflict(new { message = "Application already exists" });
            }

            apps.Add(request);
            await _lake.SaveApplicationsAsync(apps);

            // ✅ AUDIT LOG
            await _lake.SaveAuditLogAsync(new AuditLog
            {
                Action = "CREATE",
                Entity = "Application",
                EntityId = request.ApplicationName,
                PerformedBy = performedBy ?? "SYSTEM",
                Status = "Success",
                Details = "Access review created",
                Timestamp = DateTime.UtcNow
            });

            return Ok(new { message = "Access Review created successfully" });
        }

        // =====================================================
        // 🔹 GET APPLICATION BY NAME
        // =====================================================
        [HttpGet("applications/{name}")]
        public async Task<IActionResult> GetApplicationByName(string name)
        {
            var apps = await _lake.GetApplicationsAsync();

            var app = apps.FirstOrDefault(a =>
                a.ApplicationName.Equals(name, StringComparison.OrdinalIgnoreCase));

            if (app == null)
                return NotFound(new { message = "Application not found" });

            return Ok(app);
        }

        // =====================================================
        // 🔹 UPDATE ACCESS REVIEW (LOGGED)
        // =====================================================
        [HttpPut("applications/{name}")]
        public async Task<IActionResult> UpdateApplication(
            string name,
            [FromBody] ApplicationModel updated,
            [FromQuery] string? performedBy)
        {
            var apps = await _lake.GetApplicationsAsync();

            int index = apps.FindIndex(a =>
                a.ApplicationName.Equals(name, StringComparison.OrdinalIgnoreCase));

            if (index == -1)
                return NotFound(new { message = "Application not found" });

            // 🔧 SANITIZE EMPTY VALUES
            updated.Reviewer = string.IsNullOrWhiteSpace(updated.Reviewer) ? null : updated.Reviewer;
            updated.BusinessReviewer = string.IsNullOrWhiteSpace(updated.BusinessReviewer) ? null : updated.BusinessReviewer;
            updated.FallbackReviewer = string.IsNullOrWhiteSpace(updated.FallbackReviewer) ? null : updated.FallbackReviewer;
            updated.ITAdminReviewer = string.IsNullOrWhiteSpace(updated.ITAdminReviewer) ? null : updated.ITAdminReviewer;

            updated.StartDate = string.IsNullOrWhiteSpace(updated.StartDate) ? null : updated.StartDate;
            updated.EndDate = string.IsNullOrWhiteSpace(updated.EndDate) ? null : updated.EndDate;

            updated.ReviewDurationDays = updated.ReviewDurationDays == 0 ? null : updated.ReviewDurationDays;
            updated.RecurrenceEndOccurrences = updated.RecurrenceEndOccurrences == 0 ? null : updated.RecurrenceEndOccurrences;

            apps[index] = updated;
            await _lake.SaveApplicationsAsync(apps);

            // ✅ AUDIT LOG
            await _lake.SaveAuditLogAsync(new AuditLog
            {
                Action = "UPDATE",
                Entity = "Application",
                EntityId = name,
                PerformedBy = performedBy ?? "SYSTEM",
                Status = "Success",
                Details = "Access review updated",
                Timestamp = DateTime.UtcNow
            });

            return Ok(new { message = "Application updated successfully" });
        }
    }
}
