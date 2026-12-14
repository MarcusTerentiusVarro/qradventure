import { enPack } from "./en.js";
import { huPack } from "./hu.js";
import type { LocalePack, PlayerGuide, UiStrings } from "./types.js";

/**
 * Registered player locales. To add French:
 * 1. Copy `en.ts` → `fr.ts`, translate strings, set `id: "fr"` and `label`.
 * 2. Import and append `frPack` below.
 */
export const localePacks: readonly LocalePack[] = [huPack, enPack];

export const DEFAULT_LOCALE_ID = "hu";

export type ClientLocale = (typeof localePacks)[number]["id"];

export type { LocalePack, PlayerGuide, PlayerGuideSection, UiStrings } from "./types.js";

const packsById = new Map(localePacks.map((pack) => [pack.id, pack]));

export function isClientLocale(id: string): id is ClientLocale {
  return packsById.has(id);
}

export function listLocales(): ReadonlyArray<{
  id: ClientLocale;
  label: string;
  abbr: string;
}> {
  return localePacks.map(({ id, label, abbr }) => ({
    id: id as ClientLocale,
    label,
    abbr,
  }));
}

export function getLocalePack(locale: ClientLocale): LocalePack {
  const pack = packsById.get(locale);
  if (!pack) {
    return packsById.get(DEFAULT_LOCALE_ID)!;
  }
  return pack;
}

export function getUi(locale: ClientLocale): UiStrings {
  return getLocalePack(locale).ui;
}

export function getPlayerGuide(locale: ClientLocale): PlayerGuide {
  return getLocalePack(locale).guide;
}

export function timerStateLabel(locale: ClientLocale, state: string): string {
  const play = getUi(locale).play;
  switch (state) {
    case "active":
      return play.timerStateActive;
    case "expired":
      return play.timerStateExpired;
    case "stopped":
      return play.timerStateStopped;
    default:
      return state;
  }
}