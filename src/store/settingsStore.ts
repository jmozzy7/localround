import { create } from 'zustand';
import { db } from '../db';
import { encryptRecord, decryptRecord } from '../crypto/aes';
import { useAuthStore } from './authStore';

interface SettingsState {
  wardOrder: string[];
  load: () => Promise<void>;
  saveWardOrder: (order: string[]) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  wardOrder: [],

  load: async () => {
    const dek = useAuthStore.getState().dek;
    if (!dek) return;
    const row = await db.settings.get('wardOrder');
    if (!row) return;
    try {
      const order = await decryptRecord<string[]>(dek, row.nonce, row.ciphertext);
      set({ wardOrder: order });
    } catch {
      // tampered or unreadable — leave as default
    }
  },

  saveWardOrder: async (order) => {
    const dek = useAuthStore.getState().dek;
    if (!dek) throw new Error('Vault is locked');
    const enc = await encryptRecord(dek, order);
    await db.settings.put({ id: 'wardOrder', ...enc, updatedAt: Date.now() });
    set({ wardOrder: order });
  },
}));
