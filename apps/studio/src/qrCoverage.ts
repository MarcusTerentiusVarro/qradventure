import type { AdventurePackage } from "@qr-adventure/engine";
import type { GraphNodeKind } from "./adventureGraph";

function roomIdsWithQr(pkg: AdventurePackage): Set<string> {
  const ids = new Set<string>();
  for (const mapping of pkg.qr_mappings) {
    if (mapping.target.type === "room") {
      ids.add(mapping.target.id);
    }
  }
  return ids;
}

function objectIdsWithQr(pkg: AdventurePackage): Set<string> {
  const ids = new Set<string>();
  for (const mapping of pkg.qr_mappings) {
    if (mapping.target.type === "object") {
      ids.add(mapping.target.id);
    }
  }
  return ids;
}

export function entityHasQrMapping(
  pkg: AdventurePackage,
  kind: GraphNodeKind,
  entityId: string,
): boolean {
  if (kind === "room") {
    return roomIdsWithQr(pkg).has(entityId);
  }
  if (kind === "object") {
    return objectIdsWithQr(pkg).has(entityId);
  }
  return true;
}

export function roomsMissingQr(pkg: AdventurePackage): string[] {
  const covered = roomIdsWithQr(pkg);
  return pkg.rooms.filter((r) => !covered.has(r.id)).map((r) => r.id);
}

export function objectsMissingQr(pkg: AdventurePackage): string[] {
  const covered = objectIdsWithQr(pkg);
  return pkg.objects.filter((o) => !covered.has(o.id)).map((o) => o.id);
}