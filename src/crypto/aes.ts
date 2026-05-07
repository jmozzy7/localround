export async function encryptRecord(
  dek: CryptoKey,
  plaintext: unknown,
): Promise<{ nonce: number[]; ciphertext: number[] }> {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(plaintext));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce },
    dek,
    encoded,
  );
  return {
    nonce: Array.from(nonce),
    ciphertext: Array.from(new Uint8Array(ciphertext)),
  };
}

export async function decryptRecord<T>(
  dek: CryptoKey,
  nonce: number[],
  ciphertext: number[],
): Promise<T> {
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(nonce) },
    dek,
    new Uint8Array(ciphertext),
  );
  return JSON.parse(new TextDecoder().decode(plaintext)) as T;
}
