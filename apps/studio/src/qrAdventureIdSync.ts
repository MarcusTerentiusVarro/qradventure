import type { AdventurePackage, QrMappingTarget } from "@qr-adventure/engine";

function parseTarget(target: AdventurePackage["qr_mappings"][0]["target"]): QrMappingTarget {
  if (typeof target === "string") {
    return { type: "room", id: target };
  }
  return target;
}

/** Keep install / adventure-type QR targets aligned with adventure.id (see INVALID_QR_TARGET). */
export function syncAdventureQrTargets(
  pkg: AdventurePackage,
  adventureId: string,
): AdventurePackage {
  const nextId = adventureId.trim();
  if (!nextId) {
    return pkg;
  }
  let changed = false;
  const qr_mappings = pkg.qr_mappings.map((m) => {
    const t = parseTarget(m.target);
    if (t.type !== "adventure" || t.id === nextId) {
      return m;
    }
    changed = true;
    return { ...m, target: { type: "adventure" as const, id: nextId } };
  });
  return changed ? { ...pkg, qr_mappings } : pkg;
}