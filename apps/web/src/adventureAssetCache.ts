import type { AdventurePackage } from "@qr-adventure/engine";
import { resolveAdventureImageUrl } from "./adventureAssets";

const DB_NAME = "qr-adventure-assets";
const DB_VERSION = 1;
const STORE = "images";

function assetKey(adventureId: string, imageRef: string): string {
  const trimmed = imageRef.trim();
  return `${adventureId}:${trimmed}`;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed."));
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
  });
}

function collectImageRefs(pkg: AdventurePackage): string[] {
  const refs = new Set<string>();
  for (const room of pkg.rooms) {
    if (room.image?.trim()) {
      refs.add(room.image.trim());
    }
  }
  for (const object of pkg.objects) {
    if (object.image?.trim()) {
      refs.add(object.image.trim());
    }
  }
  for (const monster of pkg.monsters) {
    if (monster.image?.trim()) {
      refs.add(monster.image.trim());
    }
  }
  for (const item of pkg.items) {
    if (item.image?.trim()) {
      refs.add(item.image.trim());
    }
  }
  return [...refs];
}

/** Download scene images into IndexedDB so play works offline after install. */
export async function cachePackageImages(pkg: AdventurePackage): Promise<void> {
  const adventureId = pkg.adventure.id;
  const refs = collectImageRefs(pkg);
  if (refs.length === 0) {
    return;
  }

  const db = await openDb();
  try {
    for (const imageRef of refs) {
      const url = resolveAdventureImageUrl(adventureId, imageRef);
      if (!url) {
        continue;
      }
      let response: Response;
      try {
        response = await fetch(url, { cache: "force-cache" });
      } catch {
        continue;
      }
      if (!response.ok) {
        continue;
      }
      const blob = await response.blob();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        const store = tx.objectStore(STORE);
        const put = store.put(blob, assetKey(adventureId, imageRef));
        put.onerror = () => reject(put.error ?? new Error("IndexedDB put failed."));
        put.onsuccess = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed."));
      });
    }
  } finally {
    db.close();
  }
}

export async function readCachedImageBlob(
  adventureId: string,
  imageRef: string,
): Promise<Blob | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const store = tx.objectStore(STORE);
      const get = store.get(assetKey(adventureId, imageRef.trim()));
      get.onerror = () => reject(get.error ?? new Error("IndexedDB read failed."));
      get.onsuccess = () => resolve((get.result as Blob | undefined) ?? null);
    });
  } finally {
    db.close();
  }
}

export async function clearAdventureAssetCache(adventureId: string): Promise<void> {
  const db = await openDb();
  try {
    const keys = await new Promise<IDBValidKey[]>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const store = tx.objectStore(STORE);
      const all = store.getAllKeys();
      all.onerror = () => reject(all.error ?? new Error("IndexedDB keys failed."));
      all.onsuccess = () => resolve(all.result);
    });
    const prefix = `${adventureId}:`;
    const toDelete = keys.filter((k) => typeof k === "string" && k.startsWith(prefix));
    if (toDelete.length === 0) {
      return;
    }
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      for (const key of toDelete) {
        store.delete(key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed."));
    });
  } finally {
    db.close();
  }
}