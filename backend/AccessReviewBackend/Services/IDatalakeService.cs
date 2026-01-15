using System.Threading.Tasks;

namespace AccessReviewBackend.Services
{
    public interface IDatalakeService
    {
        Task<string> GetApplicationsAsync();
    }
}
