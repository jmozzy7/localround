import { create } from 'zustand';
import {
  vaultExists,
  pinExists,
  setupVault,
  unlockVault,
  unlockWithPin,
  setupPinWithPassphrase,
  removePin as removePinFromVault,
} from '../crypto/vault';

type AuthStatus = 'loading' | 'needs-setup' | 'locked' | 'unlocked';

interface AuthState {
  status: AuthStatus;
  dek: CryptoKey | null;
  hasPin: boolean;
  error: string | null;
  checkVault: () => Promise<void>;
  setup: (passphrase: string, pin?: string) => Promise<void>;
  unlock: (passphrase: string) => Promise<void>;
  unlockPin: (pin: string) => Promise<void>;
  setupPin: (passphrase: string, pin: string) => Promise<void>;
  removePin: () => Promise<void>;
  lock: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  dek: null,
  hasPin: false,
  error: null,

  checkVault: async () => {
    const [exists, hasPinRecord] = await Promise.all([vaultExists(), pinExists()]);
    set({ status: exists ? 'locked' : 'needs-setup', hasPin: hasPinRecord, error: null });
  },

  setup: async (passphrase, pin) => {
    try {
      const dek = await setupVault(passphrase, pin);
      set({ status: 'unlocked', dek, hasPin: !!pin, error: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Setup failed' });
    }
  },

  unlock: async (passphrase) => {
    try {
      const dek = await unlockVault(passphrase);
      set({ status: 'unlocked', dek, error: null });
    } catch {
      set({ error: 'Incorrect passphrase' });
    }
  },

  unlockPin: async (pin) => {
    try {
      const dek = await unlockWithPin(pin);
      set({ status: 'unlocked', dek, error: null });
    } catch {
      set({ error: 'Incorrect PIN' });
    }
  },

  setupPin: async (passphrase, pin) => {
    try {
      await setupPinWithPassphrase(passphrase, pin);
      set({ hasPin: true, error: null });
    } catch {
      set({ error: 'Incorrect passphrase' });
    }
  },

  removePin: async () => {
    await removePinFromVault();
    set({ hasPin: false });
  },

  lock: () => {
    set({ status: 'locked', dek: null, error: null });
  },
}));
