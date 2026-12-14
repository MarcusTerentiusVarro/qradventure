import type { AdventurePackage } from "@qr-adventure/engine";
import type { ClientLocale } from "./locales/index.js";
import type { AdventureCatalogMeta } from "./adventureCatalog";

const LANGUAGE_NAMES: Record<string, { hu: string; en: string }> = {
  hu: { hu: "Magyar", en: "Hungarian" },
  en: { hu: "Angol", en: "English" },
};

export type AdventureSummaryCounts = {
  roomCount: number;
  objectCount: number;
  monsterCount: number;
};

export function adventureCountsFromPackage(pkg: AdventurePackage): AdventureSummaryCounts {
  return {
    roomCount: pkg.rooms.length,
    objectCount: pkg.objects.length,
    monsterCount: pkg.monsters.length,
  };
}

export function adventureCountsFromCatalog(meta: AdventureCatalogMeta): AdventureSummaryCounts {
  return {
    roomCount: meta.roomCount ?? 0,
    objectCount: meta.objectCount ?? 0,
    monsterCount: meta.monsterCount ?? 0,
  };
}

export function adventureLanguageLabel(
  code: string | undefined,
  locale: ClientLocale,
): string {
  const trimmed = code?.trim();
  if (!trimmed) {
    return "—";
  }
  const key = trimmed.toLowerCase();
  return LANGUAGE_NAMES[key]?.[locale] ?? trimmed;
}