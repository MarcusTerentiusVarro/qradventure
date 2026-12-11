import type { AdventurePackage, QrMappingTarget, QrTargetType } from "./types.js";

export interface QrResolution {
  type: QrTargetType;
  id: string;
}

/** Resolve QR payload via mappings or engine:// / qr-adventure:// URIs. */
export function resolveQrPayload(
  pkg: AdventurePackage,
  payload: string,
): QrResolution | null {
  const trimmed = payload.trim();

  const mapping = pkg.qr_mappings.find((m) => m.code === trimmed);
  if (mapping) {
    const t = mapping.target as QrMappingTarget;
    return { type: t.type, id: t.id };
  }

  const engineMatch = /^engine:\/\/(room|object|adventure|monster)\/([^/?#]+)$/i.exec(trimmed);
  if (engineMatch) {
    return { type: engineMatch[1] as QrTargetType, id: engineMatch[2] };
  }

  const qrAdventureMatch =
    /^qr-adventure:\/\/[^/]+\/(room|object|adventure|monster)\/([^/?#]+)$/i.exec(trimmed);
  if (qrAdventureMatch) {
    return { type: qrAdventureMatch[1] as QrTargetType, id: qrAdventureMatch[2] };
  }

  return null;
}