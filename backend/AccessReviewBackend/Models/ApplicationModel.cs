public class ApplicationModel
{
    public string ApplicationName { get; set; }

    public string? Information { get; set; }
    public string? Reviewer { get; set; }
    public string? BusinessReviewer { get; set; }
    public string? FallbackReviewer { get; set; }

    public string? ITAdminReviewer { get; set; }

    public string? StartDate { get; set; }
    public string? EndDate { get; set; }

    public int? ReviewDurationDays { get; set; }

    public string? ReviewRecurrence { get; set; }

    public string? RecurrenceEndType { get; set; }
    public string? RecurrenceEndDate { get; set; }
    public int? RecurrenceEndOccurrences { get; set; }

    public string? SendNotificationsEmail { get; set; }
}
