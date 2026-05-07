import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { encryptRecord, decryptRecord } from '../crypto/aes';
import { useAuthStore } from './authStore';
import type { Patient } from '../types';

function byWardBed(a: Patient, b: Patient): number {
  const ward = (a.ward ?? '').localeCompare(b.ward ?? '', undefined, { sensitivity: 'base' });
  if (ward !== 0) return ward;
  const bed = (a.bed ?? '').localeCompare(b.bed ?? '', undefined, { numeric: true, sensitivity: 'base' });
  if (bed !== 0) return bed;
  return a.order - b.order;
}

function getDek(): CryptoKey {
  const dek = useAuthStore.getState().dek;
  if (!dek) throw new Error('Vault is locked');
  return dek;
}

interface PatientState {
  patients: Patient[];
  loading: boolean;
  load: () => Promise<void>;
  add: (data: Omit<Patient, 'id' | 'order' | 'createdAt'>) => Promise<void>;
  update: (id: string, data: Partial<Omit<Patient, 'id' | 'createdAt'>>) => Promise<void>;
  archive: (id: string) => Promise<void>;
  reorder: (orderedIds: string[]) => Promise<void>;
}

export const usePatientStore = create<PatientState>((set, get) => ({
  patients: [],
  loading: false,

  load: async () => {
    set({ loading: true });
    const dek = getDek();
    const rows = await db.patients.orderBy('updatedAt').toArray();
    const patients: Patient[] = [];
    for (const row of rows) {
      try {
        const p = await decryptRecord<Patient>(dek, row.nonce, row.ciphertext);
        patients.push(p);
      } catch {
        // Tampered or corrupt record — skip
      }
    }
    patients.sort(byWardBed);
    set({ patients, loading: false });
  },

  add: async (data) => {
    const dek = getDek();
    const existing = get().patients.filter(p => !p.archivedAt);
    const patient: Patient = {
      ...data,
      id: uuidv4(),
      order: existing.length,
      createdAt: Date.now(),
    };
    const enc = await encryptRecord(dek, patient);
    await db.patients.put({ id: patient.id, ...enc, updatedAt: Date.now() });
    set(s => ({ patients: [...s.patients, patient] }));
  },

  update: async (id, data) => {
    const dek = getDek();
    const patients = get().patients;
    const idx = patients.findIndex(p => p.id === id);
    if (idx === -1) return;
    const updated: Patient = { ...patients[idx], ...data };
    const enc = await encryptRecord(dek, updated);
    await db.patients.put({ id, ...enc, updatedAt: Date.now() });
    const next = [...patients];
    next[idx] = updated;
    set({ patients: next });
  },

  archive: async (id) => {
    const { update } = get();
    await update(id, { archivedAt: Date.now() });
  },

  reorder: async (orderedIds) => {
    const dek = getDek();
    const patients = [...get().patients];
    const activeById = new Map(patients.map(p => [p.id, p]));
    const reordered: Patient[] = [];
    orderedIds.forEach((id, idx) => {
      const p = activeById.get(id);
      if (p) reordered.push({ ...p, order: idx });
    });
    // Persist all reordered patients
    await Promise.all(
      reordered.map(async (p) => {
        const enc = await encryptRecord(dek, p);
        return db.patients.put({ id: p.id, ...enc, updatedAt: Date.now() });
      }),
    );
    // Merge back with archived patients
    const archived = patients.filter(p => p.archivedAt);
    set({ patients: [...reordered, ...archived] });
  },
}));
