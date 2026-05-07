import { deriveKek, DEFAULT_ARGON2_PARAMS, type Argon2Params } from './argon2';
import { db } from '../db';

const DEK_ALGO = { name: 'AES-GCM', length: 256 } as const;
const VAULT_KEY = 'main';
const PIN_KEY = 'pin';

export async function vaultExists(): Promise<boolean> {
  const record = await db.vault.get(VAULT_KEY);
  return record != null;
}

export async function pinExists(): Promise<boolean> {
  const record = await db.vault.get(PIN_KEY);
  return record != null;
}

async function wrapDekWithPin(dek: CryptoKey, pin: string): Promise<void> {
  const params: Argon2Params = DEFAULT_ARGON2_PARAMS;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const pinKek = await deriveKek(pin, salt, params);
  const wrappedDekBuf = await crypto.subtle.wrapKey('raw', dek, pinKek, 'AES-KW');
  await db.vault.put({
    key: PIN_KEY,
    salt: Array.from(salt),
    argon2Memory: params.memory,
    argon2Iterations: params.iterations,
    argon2Parallelism: params.parallelism,
    wrappedDek: Array.from(new Uint8Array(wrappedDekBuf)),
  });
}

export async function setupVault(passphrase: string, pin?: string): Promise<CryptoKey> {
  const params: Argon2Params = DEFAULT_ARGON2_PARAMS;
  const salt = crypto.getRandomValues(new Uint8Array(16));

  const kek = await deriveKek(passphrase, salt, params);

  // Generate extractable DEK so we can wrap it
  const rawDek = await crypto.subtle.generateKey(DEK_ALGO, true, ['encrypt', 'decrypt']);

  const wrappedDekBuf = await crypto.subtle.wrapKey('raw', rawDek, kek, 'AES-KW');

  await db.vault.put({
    key: VAULT_KEY,
    salt: Array.from(salt),
    argon2Memory: params.memory,
    argon2Iterations: params.iterations,
    argon2Parallelism: params.parallelism,
    wrappedDek: Array.from(new Uint8Array(wrappedDekBuf)),
  });

  // Wrap DEK with PIN while still extractable, if provided
  if (pin) {
    await wrapDekWithPin(rawDek, pin);
  }

  // Re-import as non-extractable for in-memory use
  return crypto.subtle.unwrapKey(
    'raw',
    wrappedDekBuf,
    kek,
    'AES-KW',
    DEK_ALGO,
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function unlockVault(passphrase: string): Promise<CryptoKey> {
  const record = await db.vault.get(VAULT_KEY);
  if (!record) throw new Error('No vault found');

  const params: Argon2Params = {
    memory: record.argon2Memory,
    iterations: record.argon2Iterations,
    parallelism: record.argon2Parallelism,
  };

  const kek = await deriveKek(passphrase, new Uint8Array(record.salt), params);

  return crypto.subtle.unwrapKey(
    'raw',
    new Uint8Array(record.wrappedDek),
    kek,
    'AES-KW',
    DEK_ALGO,
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function unlockWithPin(pin: string): Promise<CryptoKey> {
  const record = await db.vault.get(PIN_KEY);
  if (!record) throw new Error('No PIN configured');

  const params: Argon2Params = {
    memory: record.argon2Memory,
    iterations: record.argon2Iterations,
    parallelism: record.argon2Parallelism,
  };

  const pinKek = await deriveKek(pin, new Uint8Array(record.salt), params);

  return crypto.subtle.unwrapKey(
    'raw',
    new Uint8Array(record.wrappedDek),
    pinKek,
    'AES-KW',
    DEK_ALGO,
    false,
    ['encrypt', 'decrypt'],
  );
}

// Re-derives the passphrase KEK, unwraps DEK as extractable, wraps with PIN-KEK.
export async function setupPinWithPassphrase(passphrase: string, pin: string): Promise<void> {
  const record = await db.vault.get(VAULT_KEY);
  if (!record) throw new Error('No vault found');

  const params: Argon2Params = {
    memory: record.argon2Memory,
    iterations: record.argon2Iterations,
    parallelism: record.argon2Parallelism,
  };

  const kek = await deriveKek(passphrase, new Uint8Array(record.salt), params);

  // Unwrap as extractable so we can re-wrap with PIN-KEK
  const extractableDek = await crypto.subtle.unwrapKey(
    'raw',
    new Uint8Array(record.wrappedDek),
    kek,
    'AES-KW',
    DEK_ALGO,
    true,
    ['encrypt', 'decrypt'],
  );

  await wrapDekWithPin(extractableDek, pin);
}

export async function removePin(): Promise<void> {
  await db.vault.delete(PIN_KEY);
}
