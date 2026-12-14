import type { HuUiStrings } from "./hu.js";

export type { PlayerGuide, PlayerGuideSection } from "./guideTypes.js";

/** Canonical UI message shape (all locale files must match). */
export type UiStrings = HuUiStrings;

/** One complete language pack (UI chrome + help guide). */
export type LocalePack = {
  id: string;
  /** Native name (accessibility / docs). */
  label: string;
  /** Three-letter code shown in the compact language dropdown. */
  abbr: string;
  ui: UiStrings;
  guide: import("./guideTypes.js").PlayerGuide;
};