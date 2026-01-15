using System.Security.Cryptography;
using System.Text;

public static class CryptoHelper
{
    public static string Encrypt(string plainText)
    {
        var key = EncryptionKeyService.GetOrCreateKey();

        using var aes = Aes.Create();
        aes.Key = key;
        aes.GenerateIV();

        using var encryptor = aes.CreateEncryptor();
        var cipher = encryptor.TransformFinalBlock(
            Encoding.UTF8.GetBytes(plainText), 0, plainText.Length);

        return Convert.ToBase64String(
            aes.IV.Concat(cipher).ToArray()
        );
    }

    public static string Decrypt(string cipherText)
    {
        var key = EncryptionKeyService.GetOrCreateKey();
        var full = Convert.FromBase64String(cipherText);

        var iv = full.Take(16).ToArray();
        var cipher = full.Skip(16).ToArray();

        using var aes = Aes.Create();
        aes.Key = key;
        aes.IV = iv;

        using var decryptor = aes.CreateDecryptor();
        var plain = decryptor.TransformFinalBlock(cipher, 0, cipher.Length);

        return Encoding.UTF8.GetString(plain);
    }
}
