using System.Text.Json;
using System.Text.Json.Serialization;

namespace AccessReviewBackend.Models
{
    public class OdbcUser
    {
        public string? employee_id { get; set; }
        public string? emp_firstname { get; set; }
        public string? emp_lastname { get; set; }
        public string? custom1 { get; set; }
        public JsonElement? custom7 { get; set; }

        [JsonExtensionData]
        public Dictionary<string, JsonElement>? ExtraFields { get; set; }
        public JsonElement? custom2 { get; set; }

    }
}
