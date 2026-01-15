namespace AccessReviewBackend.Models
{
    public class AccessUserStatus
    {
        public string EmployeeId { get; set; } = string.Empty;
        public string ApplicationName { get; set; } = string.Empty;
        public string Status { get; set; } 
        public string ActionBy { get; set; }
        public DateTime ActionAt { get; set; }

    }
}
