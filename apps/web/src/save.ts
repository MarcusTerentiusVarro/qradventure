import type { AdventurePackage, SaveSlot, ValidationIssue } from "@qr-adventure/engine";
import {
  parseStoredSaveJson,
  upgradeLegacySaveSlot,
  validateSaveSlot,
} from "@qr-adventure/engine";

const LEGACY_SAVE_KEY = "qr-adventure-poc-save";

export type SaveLoadResult =
  | { status: "none" }
  | { status: "ok"; slot: SaveSlot }
  | { status: "corrupt" }
  | { status: "invalid"; issues: ValidationIssue[] };

export type SavePresence = "none" | "started" | "in_progress" | "completed";

const DEFAULT_COMPLETION_FLAG = "adventure_complete";

let legacySaveMigrated = false;

function saveStorageKey(adventureId: string): string {
  return `qr-adventure-save:${adventureId}`;
}

function migrateLegacySave(): void {
  if (legacySaveMigrated) {
    return;
  }
  legacySaveMigrated = true;
  try {
    const raw = localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) {
      return;
    }
    const parsed = parseStoredSaveJson(raw);
    if (parsed?.adventure_id) {
      const key = saveStorageKey(parsed.adventure_id);
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, raw);
      }
    }
    localStorage.removeItem(LEGACY_SAVE_KEY);
  } catch {
    localStorage.removeItem(LEGACY_SAVE_KEY);
  }
}

export function getSavePresence(
  adventureId: string,
  completionFlag?: string | null,
): SavePresence {
  migrateLegacySave();
  const raw = localStorage.getItem(saveStorageKey(adventureId));
  if (!raw) {
    return "none";
  }
  try {
    const parsed = JSON.parse(raw) as SaveSlot;
    const flag = completionFlag?.trim() || DEFAULT_COMPLETION_FLAG;
    const flags = parsed?.state?.world_state?.flags;
    if (flag && flags && flags[flag] === true) {
      return "completed";
    }
    if (parsed?.state?.player_state?.current_room != null) {
      return "in_progress";
    }
    return "started";
  } catch {
    return "none";
  }
}

export function loadSaveForPackage(pkg: AdventurePackage): SaveLoadResult {
  migrateLegacySave();
  const adventureId = pkg.adventure.id;
  let raw: string | null;
  try {
    raw = localStorage.getItem(saveStorageKey(adventureId));
  } catch {
    return { status: "corrupt" };
  }
  if (!raw) {
    return { status: "none" };
  }
  const parsed = parseStoredSaveJson(raw);
  if (!parsed) {
    return { status: "corrupt" };
  }
  const slot = upgradeLegacySaveSlot(parsed, pkg);
  const validation = validateSaveSlot(pkg, slot);
  if (!validation.valid) {
    return { status: "invalid", issues: validation.issues };
  }
  return { status: "ok", slot };
}

export function writeSave(slot: SaveSlot): void {
  migrateLegacySave();
  localStorage.setItem(saveStorageKey(slot.adventure_id), JSON.stringify(slot));
}

export function clearSave(adventureId: string): void {
  migrateLegacySave();
  localStorage.removeItem(saveStorageKey(adventureId));
}