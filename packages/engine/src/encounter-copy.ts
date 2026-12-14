import { playerCopy } from "./locale.js";
import type { AdventurePackage } from "./types.js";

/** Hint under the fight / retreat prompt when a room encounter is pending. */
export function resolveEncounterHint(pkg: AdventurePackage): string {
  const custom = pkg.adventure.encounter_hint?.trim();
  if (custom) {
    return custom;
  }
  return playerCopy(
    pkg,
    "You can scan another QR to slip away, or scan this location again later to see whether the foe has left.",
    "Másik QR-kóddal elillanhat, vagy később újra beolvashatja ezt a helyszínt, hogy lássa, elment-e az ellenfél.",
  );
}