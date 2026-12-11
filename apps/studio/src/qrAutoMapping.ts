import type { AdventurePackage, QrMapping, QrMappingTarget } from "@qr-adventure/engine";
import { entityHasQrMapping } from "./qrCoverage";
import { uniqueEntityId } from "./slugId";

export function adventureQrPrefix(adventureId: string): string {
  const parts = adventureId
    .trim()
    .split(/[^a-z0-9]+/i)
    .filter(Boolean);
  if (parts.length === 0) {
    return "ADV";
  }
  const initials = parts.map((w) => w.slice(0, 2).toUpperCase()).join("");
  return initials.slice(0, 6) || "ADV";
}

export function suggestQrPayload(pkg: AdventurePackage, entityId: string): string {
  return `${adventureQrPrefix(pkg.adventure.id)}-${entityId.toUpperCase().replace(/_/g, "-")}`;
}

function existingQrCodes(pkg: AdventurePackage): Set<string> {
  return new Set(
    pkg.qr_mappings.map((m) => m.code?.trim()).filter((c): c is string => Boolean(c)),
  );
}

export function uniqueQrPayload(pkg: AdventurePackage, base: string): string {
  const used = existingQrCodes(pkg);
  let candidate = base.trim();
  if (!candidate) {
    candidate = "CODE-1";
  }
  if (!used.has(candidate)) {
    return candidate;
  }
  let n = 2;
  while (used.has(`${candidate}-${n}`)) {
    n += 1;
  }
  return `${candidate}-${n}`;
}

export type QrEntityTarget = Extract<QrMappingTarget["type"], "room" | "object">;

/** Adds a QR mapping for a room or object that does not have one yet. */
export function createQrMappingForTarget(
  pkg: AdventurePackage,
  type: QrEntityTarget,
  entityId: string,
): { pkg: AdventurePackage; mapping: QrMapping } | null {
  if (!entityId.trim()) {
    return null;
  }
  if (entityHasQrMapping(pkg, type, entityId)) {
    return null;
  }
  if (type === "room" && !pkg.rooms.some((r) => r.id === entityId)) {
    return null;
  }
  if (type === "object" && !pkg.objects.some((o) => o.id === entityId)) {
    return null;
  }

  const mapping: QrMapping = {
    id: uniqueEntityId(pkg, `${entityId}_qr`),
    code: uniqueQrPayload(pkg, suggestQrPayload(pkg, entityId)),
    target: { type, id: entityId },
  };

  return {
    pkg: { ...pkg, qr_mappings: [...pkg.qr_mappings, mapping] },
    mapping,
  };
}