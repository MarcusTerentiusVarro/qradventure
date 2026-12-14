import {
  assertValidAdventurePackage,
  parseAdventurePackage,
  type AdventurePackage,
} from "@qr-adventure/engine";
import { cachePackageImages, clearAdventureAssetCache } from "./adventureAssetCache";
import { getCatalogEntry } from "./adventureCatalog";
import {
  clearStoredPackage,
  readStoredPackageYaml,
  writeStoredPackage,
} from "./packageStore";

export class AdventurePackageLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdventurePackageLoadError";
  }
}

async function fetchPackageYaml(url: string): Promise<string> {
  let response: Response;
  try {
    const fetchUrl = `${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`;
    response = await fetch(fetchUrl, { cache: "no-store" });
  } catch {
    throw new AdventurePackageLoadError(
      "Nem sikerült letölteni a kalandcsomagot. Ellenőrizze a kapcsolatot, és próbálja újra.",
    );
  }
  if (!response.ok) {
    throw new AdventurePackageLoadError(
      `Letöltés sikertelen (${response.status}). A csomag hiányozhat ebből az alkalmazás-buildből.`,
    );
  }
  return response.text();
}

function parseAndValidate(yaml: string, expectedId?: string): AdventurePackage {
  const pkg = parseAdventurePackage(yaml);
  assertValidAdventurePackage(pkg);
  if (expectedId && pkg.adventure.id !== expectedId) {
    throw new AdventurePackageLoadError(
      `A csomag azonosítója („${pkg.adventure.id}”) nem egyezik a várt „${expectedId}” értékkel.`,
    );
  }
  return pkg;
}

/** Fetch and validate without persisting (install preview). */
export async function fetchAdventurePackageForInstall(
  adventureId: string,
): Promise<{ pkg: AdventurePackage; yaml: string }> {
  const entry = getCatalogEntry(adventureId);
  const yaml = await fetchPackageYaml(entry.packageUrl);
  const pkg = parseAndValidate(yaml, adventureId);
  return { pkg, yaml };
}

export async function persistAdventurePackage(pkg: AdventurePackage, yaml: string): Promise<void> {
  await writeStoredPackage({
    adventure_id: pkg.adventure.id,
    adventure_version: pkg.adventure.version,
    yaml,
    stored_at: new Date().toISOString(),
  });
  await cachePackageImages(pkg);
}

/** Download YAML from the catalog URL, validate, and persist to IndexedDB (§2.7). */
export async function downloadAndStoreAdventurePackage(adventureId: string): Promise<AdventurePackage> {
  const { pkg, yaml } = await fetchAdventurePackageForInstall(adventureId);
  await persistAdventurePackage(pkg, yaml);
  return pkg;
}

/** Load installed package from IndexedDB, fetching once when missing (legacy / first resume). */
export async function loadInstalledAdventurePackage(adventureId: string): Promise<AdventurePackage> {
  const entry = getCatalogEntry(adventureId);
  let yaml = await readStoredPackageYaml(adventureId);
  if (!yaml) {
    yaml = await fetchPackageYaml(entry.packageUrl);
    const pkg = parseAndValidate(yaml, adventureId);
    await writeStoredPackage({
      adventure_id: pkg.adventure.id,
      adventure_version: pkg.adventure.version,
      yaml,
      stored_at: new Date().toISOString(),
    });
    await cachePackageImages(pkg);
    return pkg;
  }
  const pkg = parseAndValidate(yaml, adventureId);
  void cachePackageImages(pkg);
  return pkg;
}

export async function removeInstalledAdventurePackage(adventureId: string): Promise<void> {
  await clearStoredPackage(adventureId);
  await clearAdventureAssetCache(adventureId);
}