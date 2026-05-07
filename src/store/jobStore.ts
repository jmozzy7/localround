import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { encryptRecord, decryptRecord } from '../crypto/aes';
import { useAuthStore } from './authStore';
import type { Job, JobStatus } from '../types';

function getDek(): CryptoKey {
  const dek = useAuthStore.getState().dek;
  if (!dek) throw new Error('Vault is locked');
  return dek;
}

interface JobState {
  jobs: Job[];
  loading: boolean;
  load: () => Promise<void>;
  add: (data: Omit<Job, 'id' | 'createdAt'>) => Promise<void>;
  setStatus: (id: string, status: JobStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useJobStore = create<JobState>((set, get) => ({
  jobs: [],
  loading: false,

  load: async () => {
    set({ loading: true });
    const dek = getDek();
    const rows = await db.jobs.orderBy('updatedAt').toArray();
    const jobs: Job[] = [];
    for (const row of rows) {
      try {
        const j = await decryptRecord<Job>(dek, row.nonce, row.ciphertext);
        jobs.push(j);
      } catch {
        // skip tampered records
      }
    }
    set({ jobs, loading: false });
  },

  add: async (data) => {
    const dek = getDek();
    const job: Job = { ...data, id: uuidv4(), createdAt: Date.now() };
    const enc = await encryptRecord(dek, job);
    await db.jobs.put({ id: job.id, ...enc, updatedAt: Date.now() });
    set(s => ({ jobs: [...s.jobs, job] }));
  },

  setStatus: async (id, status) => {
    const dek = getDek();
    const jobs = get().jobs;
    const idx = jobs.findIndex(j => j.id === id);
    if (idx === -1) return;
    const updated: Job = {
      ...jobs[idx],
      status,
      completedAt: status === 'done' ? Date.now() : undefined,
    };
    const enc = await encryptRecord(dek, updated);
    await db.jobs.put({ id, ...enc, updatedAt: Date.now() });
    const next = [...jobs];
    next[idx] = updated;
    set({ jobs: next });
  },

  remove: async (id) => {
    await db.jobs.delete(id);
    set(s => ({ jobs: s.jobs.filter(j => j.id !== id) }));
  },
}));
