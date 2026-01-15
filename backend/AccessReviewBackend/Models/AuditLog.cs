namespace AccessReviewBackend.Models
{
    public class AuditLog
    {
        public string Action { get; set; }          
        public string Entity { get; set; }          
        public string EntityId { get; set; }        
        public string PerformedBy { get; set; }    
        public string Status { get; set; }          
        public string Details { get; set; }        
        public DateTime Timestamp { get; set; }
    }
}
