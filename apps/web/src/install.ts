export interface InstallRecord {
  adventure_id: string;
  title: string;
  installed_at: string;
  package_version: string;
  /** From package `completion_flag`; used for menu progress labels. */
  completion_flag?: string;
}

const REGISTRY_KEY = "qr-adventure-installs";
const LEGACY_INSTALL_KEY = "qr-adventure-install";
const ACTIVE_KEY = "qr-adventure-active-id";

let legacyMigrated = false;

function migrateLegacyInstall(): void {
  if (legacyMigrated) {
    return;
  }
  legacyMigrated = true;
  try {
    const raw = localStorage.getItem(LEGACY_INSTALL_KEY);
    if (!raw) {
      return;
    }
    const legacy = JSON.parse(raw) as InstallRecord;
    if (legacy?.adventure_id) {
      upsertInstall({
        adventure_id: legacy.adventure_id,
        title: legacy.title?.trim() || legacy.adventure_id,
        installed_at: legacy.installed_at || new Date().toISOString(),
        package_version: legacy.package_version || "",
      });
      if (!localStorage.getItem(ACTIVE_KEY)) {
        setActiveAdventureId(legacy.adventure_id);
      }
    }
    localStorage.removeItem(LEGACY_INSTALL_KEY);
  } catch {
    localStorage.removeItem(LEGACY_INSTALL_KEY);
  }
}

export function listInstalledAdventures(): InstallRecord[] {
  migrateLegacyInstall();
  try {
    const raw = localStorage.getItem(REGISTRY_KEY);
    if (!raw) {
      return [];
    }
    const list = JSON.parse(raw) as InstallRecord[];
    if (!Array.isArray(list)) {
      return [];
    }
    return [...list].sort(
      (a, b) => Date.parse(b.installed_at) - Date.parse(a.installed_at),
    );
  } catch {
    return [];
  }
}

export function upsertInstall(record: InstallRecord): void {
  migrateLegacyInstall();
  const list = listInstalledAdventures().filter((r) => r.adventure_id !== record.adventure_id);
  list.push(record);
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(list));
}

export function removeInstall(adventureId: string): void {
  migrateLegacyInstall();
  const list = listInstalledAdventures().filter((r) => r.adventure_id !== adventureId);
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(list));
  if (getActiveAdventureId() === adventureId) {
    localStorage.removeItem(ACTIVE_KEY);
  }
}

/** @deprecated Use listInstalledAdventures + getInstallById */
export function getInstallRecord(): InstallRecord | null {
  migrateLegacyInstall();
  const active = getActiveAdventureId();
  if (active) {
    return getInstallById(active);
  }
  const all = listInstalledAdventures();
  return all[0] ?? null;
}

export function getInstallById(adventureId: string): InstallRecord | null {
  return listInstalledAdventures().find((r) => r.adventure_id === adventureId) ?? null;
}

export function setInstallRecord(record: InstallRecord): void {
  upsertInstall(record);
  setActiveAdventureId(record.adventure_id);
}

export function clearInstallRecord(): void {
  localStorage.removeItem(REGISTRY_KEY);
  localStorage.removeItem(ACTIVE_KEY);
  localStorage.removeItem(LEGACY_INSTALL_KEY);
}

export function getActiveAdventureId(): string | null {
  migrateLegacyInstall();
  return localStorage.getItem(ACTIVE_KEY);
}

export function setActiveAdventureId(adventureId: string): void {
  localStorage.setItem(ACTIVE_KEY, adventureId);
}

export function consumeInstallUrl(): string | null {
  const id = new URLSearchParams(window.location.search).get("install");
  if (id?.trim() && window.history.replaceState) {
    const url = new URL(window.location.href);
    url.searchParams.delete("install");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }
  return id?.trim() || null;
}