import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { encryptRecord, decryptRecord } from '../crypto/aes';
import { useAuthStore } from './authStore';
import type { Encounter } from '../types';

function getDek(): CryptoKey {
  const dek = useAuthStore.getState().dek;
  if (!dek) throw new Error('Vault is locked');
  return dek;
}

interface EncounterState {
  encounters: Encounter[];
  loading: boolean;
  load: () => Promise<void>;
  add: (data: Omit<Encounter, 'id' | 'date'>) => Promise<Encounter>;
  update: (id: string, data: Partial<Omit<Encounter, 'id'>>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  encounters: [],
  loading: false,

  load: async () => {
    set({ loading: true });
    const dek = getDek();
    const rows = await db.encounters.orderBy('updatedAt').toArray();
    const encounters: Encounter[] = [];
    for (const row of rows) {
      try {
        const e = await decryptRecord<Encounter>(dek, row.nonce, row.ciphertext);
        encounters.push(e);
      } catch {
        // skip tampered
      }
    }
    set({ encounters, loading: false });
  },

  add: async (data) => {
    const dek = getDek();
    const encounter: Encounter = { ...data, id: uuidv4(), date: Date.now() };
    const enc = await encryptRecord(dek, encounter);
    await db.encounters.put({ id: encounter.id, ...enc, updatedAt: Date.now() });
    set(s => ({ encounters: [...s.encounters, encounter] }));
    return encounter;
  },

  update: async (id, data) => {
    const dek = getDek();
    const encounters = get().encounters;
    const idx = encounters.findIndex(e => e.id === id);
    if (idx === -1) return;
    const updated: Encounter = { ...encounters[idx], ...data };
    const enc = await encryptRecord(dek, updated);
    await db.encounters.put({ id, ...enc, updatedAt: Date.now() });
    const next = [...encounters];
    next[idx] = updated;
    set({ encounters: next });
  },

  remove: async (id) => {
    await db.encounters.delete(id);
    set(s => ({ encounters: s.encounters.filter(e => e.id !== id) }));
  },
}));
