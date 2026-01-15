
namespace AccessReviewBackend.Models
{
    public class GraphUser
    {
        public string Email { get; set; }
        public string Role { get; set; }
        public string Prefix { get; set; } = string.Empty;
        public string Id { get; set; }

        public string EmployeeId { get; set; }
    }
}
