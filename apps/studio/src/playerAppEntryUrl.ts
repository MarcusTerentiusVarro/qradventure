const STORAGE_KEY = "qr-adventure-studio-player-entry-url";

const DEFAULT_DEV_URL = "http://localhost:5173/";

export function readPlayerAppEntryUrl(): string {
  const stored = localStorage.getItem(STORAGE_KEY)?.trim();
  return stored || DEFAULT_DEV_URL;
}

export function writePlayerAppEntryUrl(url: string): void {
  localStorage.setItem(STORAGE_KEY, url.trim());
}

/** Normalize user input to an absolute URL string for QR encoding. */
export function normalizePlayerAppEntryUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    return new URL(withScheme).href;
  } catch {
    return null;
  }
}