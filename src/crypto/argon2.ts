import { argon2id } from 'hash-wasm';

export interface Argon2Params {
  memory: number;      // KiB
  iterations: number;
  parallelism: number;
}

export const DEFAULT_ARGON2_PARAMS: Argon2Params = {
  memory: 19456,   // 19 MiB per OWASP 2025
  iterations: 2,
  parallelism: 1,
};

export async function deriveKek(
  passphrase: string,
  salt: Uint8Array,
  params: Argon2Params = DEFAULT_ARGON2_PARAMS,
): Promise<CryptoKey> {
  const keyBytes = await argon2id({
    password: passphrase,
    salt,
    parallelism: params.parallelism,
    iterations: params.iterations,
    memorySize: params.memory,
    hashLength: 32,
    outputType: 'binary',
  });

  return crypto.subtle.importKey(
    'raw',
    keyBytes as unknown as ArrayBuffer,
    { name: 'AES-KW' },
    false,
    ['wrapKey', 'unwrapKey'],
  );
}
