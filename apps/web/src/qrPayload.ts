import type { AdventurePackage } from "@qr-adventure/engine";

/** Match adventure QR mapping codes case-insensitively; URIs keep original casing rules. */
export function normalizeQrPayload(pkg: AdventurePackage, payload: string): string {
  const trimmed = payload.trim();
  if (!trimmed) {
    return trimmed;
  }
  const hit = pkg.qr_mappings.find((m) => m.code.toLowerCase() === trimmed.toLowerCase());
  return hit?.code ?? trimmed;
}