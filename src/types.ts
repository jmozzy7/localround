export type Sex = 'M' | 'F' | 'Other';
export type JobStatus = 'pending' | 'in-progress' | 'done' | 'deferred';
export type JobPriority = 'routine' | 'urgent' | 'stat';

export interface Patient {
  id: string;
  ward: string;
  bed: string;
  identifier: string;
  urNumber?: string;
  dob?: string;        // YYYY-MM-DD
  age: number;
  sex: Sex;
  primaryProblem: string;
  activeIssues: string;
  relevantBackground: string;
  colour?: number;      // 1–5, undefined = no colour
  order: number;
  createdAt: number;
  archivedAt?: number;
}

export interface Job {
  id: string;
  patientId: string | null;
  text: string;
  status: JobStatus;
  priority: JobPriority;
  createdAt: number;
  completedAt?: number;
}

export interface Encounter {
  id: string;
  patientId: string;
  date: number;
  transcript?: string;
  generatedNote?: string;
  finalNote: string;
  modelUsed?: string;
}

export interface VaultRecord {
  key: string;
  salt: number[];
  argon2Memory: number;
  argon2Iterations: number;
  argon2Parallelism: number;
  wrappedDek: number[];
}

export interface EncryptedRow {
  id: string;
  nonce: number[];
  ciphertext: number[];
  updatedAt: number;
}
