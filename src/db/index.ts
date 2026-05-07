import Dexie, { type Table } from 'dexie';
import type { EncryptedRow, VaultRecord } from '../types';

class LocalRoundDB extends Dexie {
  patients!: Table<EncryptedRow>;
  jobs!: Table<EncryptedRow>;
  encounters!: Table<EncryptedRow>;
  settings!: Table<EncryptedRow>;
  vault!: Table<VaultRecord>;

  constructor() {
    super('LocalRound');
    this.version(1).stores({
      patients: '&id, updatedAt',
      jobs: '&id, updatedAt',
      encounters: '&id, updatedAt',
      vault: '&key',
    });
    this.version(2).stores({
      settings: '&id, updatedAt',
    });
  }
}

export const db = new LocalRoundDB();
