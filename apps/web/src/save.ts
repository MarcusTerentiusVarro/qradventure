import type { SaveSlot } from "@qr-adventure/engine";

const STORAGE_KEY = "qr-adventure-poc-save";

export function loadSave(): SaveSlot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as SaveSlot;
  } catch {
    return null;
  }
}

export function writeSave(slot: SaveSlot): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(slot));
}

export function clearSave(): void {
  localStorage.removeItem(STORAGE_KEY);
}