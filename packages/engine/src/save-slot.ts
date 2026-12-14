import type { AdventurePackage, SaveSlot, StateStore } from "./types.js";

/** Parse JSON already loaded from storage; does not validate against a package. */
export function parseStoredSaveJson(raw: string): SaveSlot | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  return coerceSaveSlot(data);
}

function coerceSaveSlot(data: unknown): SaveSlot | null {
  if (!data || typeof data !== "object") {
    return null;
  }
  const record = data as Record<string, unknown>;
  if (record.save_version !== 1) {
    return null;
  }
  if (typeof record.adventure_id !== "string" || !record.adventure_id.trim()) {
    return null;
  }
  if (!record.state || typeof record.state !== "object") {
    return null;
  }

  return {
    save_version: 1,
    adventure_id: record.adventure_id,
    adventure_version:
      typeof record.adventure_version === "string" ? record.adventure_version : "",
    created_at: typeof record.created_at === "string" ? record.created_at : "",
    last_played_at: typeof record.last_played_at === "string" ? record.last_played_at : "",
    state: record.state as StateStore,
  };
}

/**
 * Fills metadata missing from pre–milestone-5 saves. Does not change incompatible versions.
 */
export function upgradeLegacySaveSlot(slot: SaveSlot, pkg: AdventurePackage): SaveSlot {
  const now = new Date().toISOString();
  let adventure_version = slot.adventure_version;
  if (!adventure_version.trim()) {
    adventure_version = pkg.adventure.version;
  }
  return {
    ...slot,
    adventure_version,
    created_at: slot.created_at.trim() ? slot.created_at : now,
    last_played_at: slot.last_played_at.trim() ? slot.last_played_at : now,
  };
}

export function createNewSaveMetadata(pkg: AdventurePackage): Pick<
  SaveSlot,
  "save_version" | "adventure_id" | "adventure_version" | "created_at" | "last_played_at"
> {
  const now = new Date().toISOString();
  return {
    save_version: 1,
    adventure_id: pkg.adventure.id,
    adventure_version: pkg.adventure.version,
    created_at: now,
    last_played_at: now,
  };
}