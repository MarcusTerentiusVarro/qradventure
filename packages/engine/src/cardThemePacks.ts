/**
 * Card theme pack ids — keep in sync with `apps/web/public/themes/manifest.json`.
 * Each pack is `public/themes/<id>/` with `light/` and `dark/` appearances.
 */
export const KNOWN_CARD_THEME_PACKS = ["basic"] as const;

export type CardThemePackId = (typeof KNOWN_CARD_THEME_PACKS)[number];

export const DEFAULT_CARD_THEME_PACK: CardThemePackId = "basic";

export function isKnownCardThemePack(id: string | undefined): boolean {
  return Boolean(id && (KNOWN_CARD_THEME_PACKS as readonly string[]).includes(id));
}

export function cardThemeLayoutHref(pack: string): string {
  return `/themes/${pack}/card-play-layout.css`;
}

export function cardThemeAppearanceHref(pack: string, appearance: "light" | "dark"): string {
  return `/themes/${pack}/${appearance}/theme.css`;
}