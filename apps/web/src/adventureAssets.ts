import { ADVENTURE_CATALOG } from "./adventureCatalog";

/** Resolve a package `image` field to a fetchable URL under `public/adventures/`. */
export function resolveAdventureImageUrl(
  adventureId: string,
  imageRef: string,
): string | null {
  const trimmed = imageRef.trim();
  if (!trimmed) {
    return null;
  }
  const entry = ADVENTURE_CATALOG[adventureId];
  if (!entry) {
    return null;
  }
  const base = import.meta.env.BASE_URL ?? "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;
  const rel = trimmed.includes("/") ? trimmed : `images/${trimmed}`;
  return `${prefix}adventures/${entry.folder}/${rel}`;
}