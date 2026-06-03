import type { Entity } from '../../utils/types';
import type { DatasetMeta } from '../dataset/types';
import { BUNDLED_DATASET_ID } from '../dataset/types';

const DB_NAME = 'fog-signal-kiosk-data';
const DB_VERSION = 1;
const STORE = 'datasets';
const META_KEY = 'fog-signal-active-dataset';

interface StoredRecord {
  meta: DatasetMeta;
  entities: Entity[];
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'meta.id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

function idbGet<T>(db: IDBDatabase, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB get failed'));
  });
}

function idbPut(db: IDBDatabase, value: StoredRecord): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB put failed'));
  });
}

function idbDelete(db: IDBDatabase, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
  });
}

function idbGetAllMeta(db: IDBDatabase): Promise<DatasetMeta[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => {
      const rows = (req.result as StoredRecord[]) ?? [];
      resolve(rows.map((r) => r.meta).sort((a, b) => b.importedAt.localeCompare(a.importedAt)));
    };
    req.onerror = () => reject(req.error ?? new Error('IndexedDB getAll failed'));
  });
}

export function getActiveDatasetId(): string {
  try {
    return localStorage.getItem(META_KEY) ?? BUNDLED_DATASET_ID;
  } catch {
    return BUNDLED_DATASET_ID;
  }
}

export function setActiveDatasetId(id: string): void {
  localStorage.setItem(META_KEY, id);
}

export async function saveDataset(meta: DatasetMeta, entities: Entity[]): Promise<void> {
  const db = await openDb();
  await idbPut(db, { meta, entities });
  db.close();
}

export async function loadDataset(id: string): Promise<StoredRecord | null> {
  if (id === BUNDLED_DATASET_ID) return null;
  const db = await openDb();
  const row = await idbGet<StoredRecord>(db, id);
  db.close();
  return row ?? null;
}

export async function deleteDataset(id: string): Promise<void> {
  if (id === BUNDLED_DATASET_ID) return;
  const db = await openDb();
  await idbDelete(db, id);
  db.close();
  if (getActiveDatasetId() === id) {
    setActiveDatasetId(BUNDLED_DATASET_ID);
  }
}

export async function listStoredDatasets(): Promise<DatasetMeta[]> {
  const db = await openDb();
  const metas = await idbGetAllMeta(db);
  db.close();
  return metas;
}

export async function loadBundledEntities(): Promise<{ meta: DatasetMeta; entities: Entity[] }> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/jurisdictions.json`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const entities: Entity[] = Array.isArray(data) ? data : data?.entities ?? [];
  if (!Array.isArray(entities) || !entities.length) throw new Error('Bundled dataset is empty or malformed');

  const meta: DatasetMeta = {
    id: BUNDLED_DATASET_ID,
    name: typeof data?.show === 'string' ? data.show : 'Bundled default',
    show: typeof data?.show === 'string' ? data.show : undefined,
    note: typeof data?.note === 'string' ? data.note : undefined,
    source: 'bundled',
    importedAt: '1970-01-01T00:00:00.000Z',
    entityCount: entities.length,
  };
  return { meta, entities };
}
