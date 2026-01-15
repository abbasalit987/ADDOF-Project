using Azure;
using Azure.Storage;
using Azure.Storage.Files.DataLake;
using System.Text;
using System.Text.Json;
using AccessReviewBackend.Models;

namespace AccessReviewBackend.Services
{
    public class AzureDataLakeService
    {
        private readonly string _accountName;
        private readonly string _accountKey;
        private readonly string _fileSystem;

        public AzureDataLakeService(RuntimeConfigService runtime)
        {
            var lake = runtime.Config.AzureDataLake;

            _accountName = lake.AccountName;
            _accountKey = lake.AccountKey;
            _fileSystem = lake.FileSystem;
        }

       
        private DataLakeFileSystemClient GetFileSystem()
        {
            string serviceUri = $"https://{_accountName}.dfs.core.windows.net";
            var credential = new StorageSharedKeyCredential(_accountName, _accountKey);

            var serviceClient = new DataLakeServiceClient(new Uri(serviceUri), credential);
            var fs = serviceClient.GetFileSystemClient(_fileSystem);

            fs.CreateIfNotExists();
            return fs;
        }

     
        private DataLakeFileClient GetUsersFile()
        {
            var fs = GetFileSystem();

            var directory = fs.GetDirectoryClient("auth");
            directory.CreateIfNotExists();

            return directory.GetFileClient("users.json");
        }

        public async Task<List<User>> GetUsersAsync()
        {
            var file = GetUsersFile();

            try
            {
                if (!await file.ExistsAsync())
                    return new List<User>();

                var download = await file.ReadAsync();
                using var reader = new StreamReader(download.Value.Content);
                string json = await reader.ReadToEndAsync();

                if (string.IsNullOrWhiteSpace(json))
                    return new List<User>();

                return JsonSerializer.Deserialize<List<User>>(
                    json,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
                ) ?? new List<User>();
            }
            catch (RequestFailedException ex) when (ex.Status == 404)
            {
                return new List<User>();
            }
        }

        public async Task SaveUsersAsync(List<User> users)
        {
            var file = GetUsersFile();

            string json = JsonSerializer.Serialize(
                users,
                new JsonSerializerOptions { WriteIndented = true }
            );

            using var stream = new MemoryStream(Encoding.UTF8.GetBytes(json));
            await file.UploadAsync(stream, overwrite: true);
        }

      
        private DataLakeFileClient GetApplicationsFile()
        {
            var fs = GetFileSystem();

            var directory = fs.GetDirectoryClient("apps");
            directory.CreateIfNotExists();

            return directory.GetFileClient("applications.json");
        }

        public async Task<List<ApplicationModel>> GetApplicationsAsync()
        {
            var file = GetApplicationsFile();

            try
            {
                if (!await file.ExistsAsync())
                    return new List<ApplicationModel>();

                var download = await file.ReadAsync();
                using var reader = new StreamReader(download.Value.Content);
                string json = await reader.ReadToEndAsync();

                if (string.IsNullOrWhiteSpace(json))
                    return new List<ApplicationModel>();

                return JsonSerializer.Deserialize<List<ApplicationModel>>(
                    json,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
                ) ?? new List<ApplicationModel>();
            }
            catch (RequestFailedException ex) when (ex.Status == 404)
            {
                return new List<ApplicationModel>();
            }
        }

        public async Task SaveApplicationsAsync(List<ApplicationModel> apps)
        {
            var file = GetApplicationsFile();

            string json = JsonSerializer.Serialize(
                apps,
                new JsonSerializerOptions { WriteIndented = true }
            );

            using var stream = new MemoryStream(Encoding.UTF8.GetBytes(json));
            await file.UploadAsync(stream, overwrite: true);
        }

       
        private DataLakeFileClient GetAuditFile()
        {
            var fs = GetFileSystem();

            var directory = fs.GetDirectoryClient("audit");
            directory.CreateIfNotExists();

            return directory.GetFileClient("audit-log.json");
        }

        public async Task SaveAuditLogAsync(AuditLog log)
        {
            var file = GetAuditFile();

            List<AuditLog> logs = new();

            if (await file.ExistsAsync())
            {
                var download = await file.ReadAsync();
                using var reader = new StreamReader(download.Value.Content);
                var json = await reader.ReadToEndAsync();

                if (!string.IsNullOrWhiteSpace(json))
                {
                    logs = JsonSerializer.Deserialize<List<AuditLog>>(json) ?? new();
                }
            }

            logs.Add(log);

            var updatedJson = JsonSerializer.Serialize(
                logs,
                new JsonSerializerOptions { WriteIndented = true }
            );

            using var stream = new MemoryStream(Encoding.UTF8.GetBytes(updatedJson));
            await file.UploadAsync(stream, overwrite: true);
        }
    }
}
