using AccessReviewBackend.Models;
using System.Text.Json;

public class RuntimeConfigService
{
    private const string ConfigFile = "data.json";
    private SetupConfig _config;

    public RuntimeConfigService()
    {
        if (!File.Exists(ConfigFile))
            return;

        var encrypted = File.ReadAllText(ConfigFile);
        var decrypted = CryptoHelper.Decrypt(encrypted);

        _config = JsonSerializer.Deserialize<SetupConfig>(decrypted);
    }

    public bool IsConfigured => _config != null;

    public SetupConfig Config => _config;
}
