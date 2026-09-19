import CryptoJS from 'crypto-js';

// Decrypt AES-256-CBC encrypted API responses
export function decryptResponse(encryptedPayload: { data: string; iv: string }): any {
  try {
    const keyString = process.env.NEXT_PUBLIC_API_ENCRYPTION_KEY || '';
    
    if (keyString.length !== 32) {
      console.warn('NEXT_PUBLIC_API_ENCRYPTION_KEY is not 32 characters. Decryption skipped.');
      return encryptedPayload;
    }

    const key = CryptoJS.enc.Utf8.parse(keyString);
    const iv = CryptoJS.enc.Hex.parse(encryptedPayload.iv);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: CryptoJS.enc.Hex.parse(encryptedPayload.data) } as any,
      key,
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedStr);
  } catch (error) {
    console.error('Failed to decrypt response:', error);
    return encryptedPayload;
  }
}
