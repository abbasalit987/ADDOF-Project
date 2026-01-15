using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using AccessReviewBackend.Models;
using AccessReviewBackend.Services;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/access")]
    public class AccessController : ControllerBase
    {
        private readonly HttpClient _http;
        private readonly AzureDataLakeService _lake;

        public AccessController(AzureDataLakeService lake)
        {
            _lake = lake;
            _http = new HttpClient
            {
                Timeout = TimeSpan.FromSeconds(20)
            };
        }

     
        [HttpPost("revoke")]
        public async Task<IActionResult> Revoke(
            [FromBody] EmployeeStatusRequest req,
            [FromQuery] string? performedBy)
        {
            if (req == null || string.IsNullOrWhiteSpace(req.EmployeeId))
                return BadRequest(new { error = "EmployeeId is required" });

            if (!int.TryParse(req.EmployeeId, out int empId))
                return BadRequest(new { error = "EmployeeId must be a valid number" });

            var payload = new
            {
                emp_id = empId,
                status = "Inactive"
            };

            var response = await _http.PostAsJsonAsync(
                "http://app.minishar.com/api/odbc/updateupn",
                payload);

            var responseBody = await response.Content.ReadAsStringAsync();

            
            if (!response.IsSuccessStatusCode)
            {
                await _lake.SaveAuditLogAsync(new AuditLog
                {
                    Action = "REVOKE",
                    Entity = "User",
                    EntityId = empId.ToString(),
                    PerformedBy = performedBy ?? "SYSTEM",
                    Status = "Failed",
                    Details = responseBody,
                    Timestamp = DateTime.UtcNow
                });

                return StatusCode((int)response.StatusCode, responseBody);
            }

           
            await _lake.SaveAuditLogAsync(new AuditLog
            {
                Action = "REVOKE",
                Entity = "User",
                EntityId = empId.ToString(),
                PerformedBy = performedBy ?? "SYSTEM",
                Status = "Success",
                Details = "User access revoked successfully",
                Timestamp = DateTime.UtcNow
            });

            return Ok(new { message = "Employee revoked successfully" });
        }

     
        [HttpPost("approve")]
        public async Task<IActionResult> Approve(
            [FromBody] EmployeeStatusRequest req,
            [FromQuery] string? performedBy)
        {
            if (req == null || string.IsNullOrWhiteSpace(req.EmployeeId))
                return BadRequest(new { error = "EmployeeId is required" });

            if (!int.TryParse(req.EmployeeId, out int empId))
                return BadRequest(new { error = "EmployeeId must be a valid number" });

            var payload = new
            {
                emp_id = empId,
                status = "Active"
            };

            var response = await _http.PostAsJsonAsync(
                "http://app.minishar.com/api/odbc/updateupn",
                payload);

            var responseBody = await response.Content.ReadAsStringAsync();

           
            if (!response.IsSuccessStatusCode)
            {
                await _lake.SaveAuditLogAsync(new AuditLog
                {
                    Action = "APPROVE",
                    Entity = "User",
                    EntityId = empId.ToString(),
                    PerformedBy = performedBy ?? "SYSTEM",
                    Status = "Failed",
                    Details = responseBody,
                    Timestamp = DateTime.UtcNow
                });

                return StatusCode((int)response.StatusCode, responseBody);
            }

           
            await _lake.SaveAuditLogAsync(new AuditLog
            {
                Action = "APPROVE",
                Entity = "User",
                EntityId = empId.ToString(),
                PerformedBy = performedBy ?? "SYSTEM",
                Status = "Success",
                Details = "User access approved successfully",
                Timestamp = DateTime.UtcNow
            });

            return Ok(new { message = "Employee approved successfully" });
        }
    }
}
