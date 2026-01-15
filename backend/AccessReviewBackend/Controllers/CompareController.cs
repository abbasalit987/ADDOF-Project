using Microsoft.AspNetCore.Mvc;
using AccessReviewBackend.Models;
using AccessReviewBackend.Services;
using System.Text.Json;
using static System.Net.WebRequestMethods;

namespace AccessReviewBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CompareController : ControllerBase
    {
        private readonly RuntimeConfigService _runtime;
        private readonly HttpClient _http;

        public CompareController(RuntimeConfigService runtime)
        {
            _runtime = runtime;
            _http = new HttpClient { Timeout = TimeSpan.FromSeconds(20) };
        }


        
        [HttpGet]
        public async Task<IActionResult> Compare()
        {
            try
            {
                var odbcUsers = await _http.GetFromJsonAsync<List<OdbcUser>>(
                    "http://40.121.214.17/api/odbc");

                if (odbcUsers == null || !odbcUsers.Any())
                    return Ok(new List<object>());

                var graph = new GraphService(_runtime.Config);

                var entraUsers = await graph.GetGroupMembersAsync();

                var entraLookup = entraUsers
                    .Where(u => !string.IsNullOrWhiteSpace(u.EmployeeId))
                    .ToLookup(u => u.EmployeeId!.ToLower());

                var result = odbcUsers.Select(emp =>
                {
                    var empId = emp.employee_id?.Trim().ToLower();
                    bool inEntra = !string.IsNullOrEmpty(empId) &&
                                   entraLookup[empId].Any();

                   
                    var role =
                        emp.custom7.HasValue &&
                        emp.custom7.Value.ValueKind == JsonValueKind.String
                            ? emp.custom7.Value.GetString()
                            : "N/A";

                    return new
                    {
                        name = $"{emp.emp_firstname} {emp.emp_lastname}".Trim(),
                        email = $"{empId}@company.com",
                        role,
                        inEntra
                    };
                });

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

      
        [HttpGet("{appName}")]
        public async Task<IActionResult> CompareApp(
            string appName,
            [FromQuery] string reviewerEmail)
        {
            try
            {
                reviewerEmail = reviewerEmail?.Trim().ToLower();
                if (string.IsNullOrEmpty(reviewerEmail))
                    return Ok(new List<object>());

                var odbcUsers = await _http.GetFromJsonAsync<List<OdbcUser>>(
                    "http://40.121.214.17/api/odbc")
                    ?? new List<OdbcUser>();

                
                var adminUsers = odbcUsers
                    .Where(u =>
                        u.custom7 is JsonElement el &&
                        el.ValueKind == JsonValueKind.String &&
                        el.GetString()!.Equals("Admin",
                            StringComparison.OrdinalIgnoreCase))
                    .ToList();

                if (!adminUsers.Any())
                    return Ok(new List<object>());

                var graph = new GraphService(_runtime.Config);

                var entraUsers = await graph.GetAllEntraUsersAsync();

                var entraLookup = entraUsers
                    .Where(u => !string.IsNullOrWhiteSpace(u.EmployeeId))
                    .ToLookup(u => u.EmployeeId!.ToLower());

                var results = new List<object>();

                foreach (var admin in adminUsers)
                {
                    var empId = admin.employee_id?.Trim().ToLower();
                    if (string.IsNullOrEmpty(empId)) continue;

                    var entraUser =
                        entraLookup[empId].FirstOrDefault()
                        ?? await graph.FindUserByEmployeeIdAsync(empId);

                    if (entraUser == null) continue;

                    string? managerEmail;
                    try
                    {
                        managerEmail = (await graph.GetManagerEmailAsync(entraUser.Id))
                            ?.Trim().ToLower();
                    }
                    catch
                    {
                        continue;
                    }

                    if (managerEmail != reviewerEmail)
                        continue;

                    // ⭐ READ STATUS SAFELY
                    string? apiStatus = null;

                    if (admin.custom2 is JsonElement s && s.ValueKind == JsonValueKind.String)
                        apiStatus = s.GetString();
                    else if (admin.custom2 != null)
                        apiStatus = admin.custom2.ToString();

                    apiStatus = apiStatus?.Trim()?.ToLower();

                    Console.WriteLine($"ADMIN {admin.employee_id} STATUS = {apiStatus}");

                    results.Add(new
                    {
                        employeeId = admin.employee_id,
                        name = $"{admin.emp_firstname} {admin.emp_lastname}".Trim(),
                        email = entraUser.Email,
                        role = "Admin",
                        manager = managerEmail,
                        assignedToReviewer = true,
                        inEntra = true,

                        apiStatus,        // << RAW VALUE NOW EXISTS

                        status =
                            apiStatus == "active" ? "approved" :
                            apiStatus == "inactive" ? "revoked" :
                            "pending"
                    });
                }


                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }



        // =====================================================
        // 🔹 IT ADMIN REVIEWER (NEW API)
        // =====================================================
        [HttpGet("itadmin/{appName}")]
        public async Task<IActionResult> CompareITAdmin(
      string appName,
      [FromQuery] string reviewerEmail)
        {
            try
            {
                reviewerEmail = reviewerEmail?.Trim().ToLower();
                if (string.IsNullOrEmpty(reviewerEmail))
                    return Ok(new List<object>());

                var odbcUsers = await _http.GetFromJsonAsync<List<OdbcUser>>(
                    "http://40.121.214.17/api/odbc")
                    ?? new List<OdbcUser>();

                // ⭐ FILTER ONLY FRONT OFFICE USERS
                var frontOfficeUsers = odbcUsers
                    .Where(u =>
                        u.custom7 is JsonElement job
                        && job.ValueKind == JsonValueKind.String
                        && job.GetString()!.Equals("Front Office",
                            StringComparison.OrdinalIgnoreCase))
                    .ToList();

                if (!frontOfficeUsers.Any())
                    return Ok(new List<object>());

                var graph = new GraphService(_runtime.Config);
                var entraUsers = await graph.GetAllEntraUsersAsync();

                var entraLookup = entraUsers
                    .Where(u => !string.IsNullOrWhiteSpace(u.EmployeeId))
                    .ToLookup(u => u.EmployeeId!.ToLower());

                var results = new List<object>();

                foreach (var emp in frontOfficeUsers)
                {
                    var empId = emp.employee_id?.Trim().ToLower();
                    if (string.IsNullOrEmpty(empId))
                        continue;

                    var entraUser =
                        entraLookup[empId].FirstOrDefault()
                        ?? await graph.FindUserByEmployeeIdAsync(empId);

                    if (entraUser == null)
                        continue;

                    string? managerEmail;
                    try
                    {
                        managerEmail = (await graph.GetManagerEmailAsync(entraUser.Id))
                            ?.Trim().ToLower();
                    }
                    catch
                    {
                        continue;
                    }

                    if (managerEmail != reviewerEmail)
                        continue;

                    // ⭐ READ STATUS SAFELY — ALWAYS RETURNS A STRING
                    string? apiStatus = null;

                    if (emp.custom2 is JsonElement s && s.ValueKind == JsonValueKind.String)
                        apiStatus = s.GetString();
                    else if (emp.custom2 != null)
                        apiStatus = emp.custom2.ToString();

                    apiStatus = apiStatus?.Trim();

                    Console.WriteLine($"EMP {emp.employee_id} STATUS = {apiStatus}");

                    results.Add(new
                    {
                        employeeId = emp.employee_id,
                        name = $"{emp.emp_firstname} {emp.emp_lastname}".Trim(),
                        email = entraUser.Email,
                        role = "Front Office",
                        manager = managerEmail,
                        assignedToReviewer = true,
                        inEntra = true,

                        apiStatus,   // ← RAW HR VALUE
                        status = apiStatus
                    });
                }

                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }



    }
}
