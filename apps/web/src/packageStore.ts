const DB_NAME = "qr-adventure-packages";
const DB_VERSION = 1;
const STORE = "packages";

export interface StoredPackageRecord {
  adventure_id: string;
  adventure_version: string;
  yaml: string;
  stored_at: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed."));
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "adventure_id" });
      }
    };
  });
}

export async function readStoredPackageYaml(adventureId: string): Promise<string | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const store = tx.objectStore(STORE);
      const get = store.get(adventureId);
      get.onerror = () => reject(get.error ?? new Error("IndexedDB read failed."));
      get.onsuccess = () => {
        const row = get.result as StoredPackageRecord | undefined;
        resolve(row?.yaml ?? null);
      };
    });
  } finally {
    db.close();
  }
}

export async function writeStoredPackage(record: StoredPackageRecord): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const put = store.put(record);
      put.onerror = () => reject(put.error ?? new Error("IndexedDB write failed."));
      put.onsuccess = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed."));
    });
  } finally {
    db.close();
  }
}

export async function clearStoredPackage(adventureId: string): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const del = store.delete(adventureId);
      del.onerror = () => reject(del.error ?? new Error("IndexedDB delete failed."));
      del.onsuccess = () => resolve();
    });
  } finally {
    db.close();
  }
}