import type { AdventurePackage } from "@qr-adventure/engine";

const ID_PATTERN = /^[a-z][a-z0-9_]*$/i;

export function slugFromTitle(title: string, fallback = "entity"): string {
  const slug =
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || fallback;
  return ID_PATTERN.test(slug) ? slug : fallback;
}

export function collectPackageEntityIds(pkg: AdventurePackage): Set<string> {
  const ids = new Set<string>();
  ids.add(pkg.adventure.id);
  for (const list of [
    pkg.rooms,
    pkg.objects,
    pkg.items,
    pkg.monsters,
    pkg.timers,
    pkg.events,
    pkg.conditions,
    pkg.puzzles ?? [],
    pkg.qr_mappings,
  ]) {
    for (const entry of list) {
      if (entry?.id) {
        ids.add(entry.id);
      }
    }
  }
  return ids;
}

/** Unique id from a title slug; appends _2, _3, … on collision. */
export function uniqueEntityId(
  pkg: AdventurePackage,
  titleOrBase: string,
  extraReserved?: Iterable<string>,
): string {
  const used = collectPackageEntityIds(pkg);
  if (extraReserved) {
    for (const id of extraReserved) {
      used.add(id);
    }
  }
  const base = slugFromTitle(titleOrBase);
  if (!used.has(base)) {
    return base;
  }
  let n = 2;
  while (used.has(`${base}_${n}`)) {
    n += 1;
  }
  return `${base}_${n}`;
}