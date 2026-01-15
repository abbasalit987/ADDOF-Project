namespace AccessReviewBackend.Models
{
    public class SetupConfig
    {
        public AzureDataLakeConfig AzureDataLake { get; set; }
        public AzureAdConfig AzureAd { get; set; }
        public GraphConfig Graph { get; set; }
    }

    public class AzureDataLakeConfig
    {
        public string AccountName { get; set; }
        public string AccountKey { get; set; }
        public string FileSystem { get; set; }
    }

    public class AzureAdConfig
    {
        public string ClientId { get; set; }
        public string ClientSecret { get; set; }
        public string TenantId { get; set; }
    }

    public class GraphConfig
    {
        public string SecurityAdmin { get; set; }
        public string ApplicationAdmin { get; set; }
        public string ITAdmin { get; set; }
        public string BusinessAdmin { get; set; }
        public string HrGroupId { get; set; }
    }

}
