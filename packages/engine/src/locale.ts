import type { AdventurePackage } from "./types.js";

export function adventureIsHungarian(pkg: AdventurePackage): boolean {
  const lang = pkg.adventure.language?.trim().toLowerCase();
  return lang === "hu" || lang?.startsWith("hu-") === true;
}

/** Player-facing copy when the adventure does not supply its own string. */
export function playerCopy(
  pkg: AdventurePackage,
  en: string,
  hu: string,
): string {
  return adventureIsHungarian(pkg) ? hu : en;
}