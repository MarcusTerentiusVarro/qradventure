import generated from "./adventureCatalog.generated.json";

/** Populated at dev/build time from adventures/ by scripts/sync-adventure-packages.mjs */
export type AdventureCatalogMeta = {
  /** Folder under public/adventures/ (may differ from adventure id). */
  folder: string;
  /** @deprecated Legacy text install codes; catalog + app URL QR is preferred. */
  installCode?: string;
  /** Short label on the install picker */
  label: string;
  /** Full adventure title from YAML */
  title?: string;
  language?: string;
  roomCount?: number;
  objectCount?: number;
  monsterCount?: number;
};

export const ADVENTURE_CATALOG: Record<string, AdventureCatalogMeta> =
  generated.entries as Record<string, AdventureCatalogMeta>;

export const DEFAULT_ADVENTURE_ID = generated.defaultAdventureId;

export function listCatalogEntries(): { id: string; meta: AdventureCatalogMeta }[] {
  return Object.entries(ADVENTURE_CATALOG)
    .map(([id, meta]) => ({ id, meta }))
    .sort((a, b) =>
      catalogDisplayTitle(a.meta).localeCompare(catalogDisplayTitle(b.meta), "hu"),
    );
}

export function catalogDisplayTitle(meta: AdventureCatalogMeta): string {
  return meta.title?.trim() || meta.label;
}

export function isKnownCatalogAdventure(adventureId: string): boolean {
  return adventureId in ADVENTURE_CATALOG;
}

export function getCatalogEntry(adventureId: string): { adventureId: string; packageUrl: string } {
  const entry = ADVENTURE_CATALOG[adventureId];
  if (!entry) {
    throw new Error(`Unknown adventure: ${adventureId}`);
  }
  const base = import.meta.env.BASE_URL ?? "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return {
    adventureId,
    packageUrl: `${prefix}adventures/${entry.folder}/adventure.yaml`,
  };
}

export function resolveInstallCodeToAdventureId(code: string): string | null {
  const trimmed = code.trim();
  for (const [adventureId, meta] of Object.entries(ADVENTURE_CATALOG)) {
    if (meta.installCode === trimmed) {
      return adventureId;
    }
  }
  return null;
}

export function resolveInstallOfferId(raw: string | null): string | null {
  if (!raw?.trim()) {
    return null;
  }
  const trimmed = raw.trim();
  if (isKnownCatalogAdventure(trimmed)) {
    return trimmed;
  }
  const fromCode = resolveInstallCodeToAdventureId(trimmed);
  return fromCode;
}