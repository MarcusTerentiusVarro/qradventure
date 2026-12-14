import type { AdventurePackage } from "./types.js";

/** Distinct `image` paths in a package (scene art + player map `plans/`). */
export function collectPackageImageRefs(pkg: AdventurePackage): string[] {
  const refs = new Set<string>();
  for (const floor of pkg.design?.floors ?? []) {
    if (floor.image?.trim()) {
      refs.add(floor.image.trim());
    }
  }
  for (const room of pkg.rooms) {
    if (room.image?.trim()) {
      refs.add(room.image.trim());
    }
  }
  for (const object of pkg.objects) {
    if (object.image?.trim()) {
      refs.add(object.image.trim());
    }
  }
  for (const monster of pkg.monsters) {
    if (monster.image?.trim()) {
      refs.add(monster.image.trim());
    }
  }
  for (const item of pkg.items) {
    if (item.image?.trim()) {
      refs.add(item.image.trim());
    }
  }
  return [...refs];
}