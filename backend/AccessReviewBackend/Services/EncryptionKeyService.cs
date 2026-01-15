using System.Security.Cryptography;

public static class EncryptionKeyService
{
    private static readonly string KeyFile = "key.bin";

    public static byte[] GetOrCreateKey()
    {
        if (File.Exists(KeyFile))
        {
            var protectedKey = File.ReadAllBytes(KeyFile);
            return ProtectedData.Unprotect(
                protectedKey,
                null,
                DataProtectionScope.LocalMachine
            );
        }

        using var aes = Aes.Create();
        aes.KeySize = 256;
        aes.GenerateKey();

        var protectedBytes = ProtectedData.Protect(
            aes.Key,
            null,
            DataProtectionScope.LocalMachine
        );

        File.WriteAllBytes(KeyFile, protectedBytes);
        return aes.Key;
    }
}
