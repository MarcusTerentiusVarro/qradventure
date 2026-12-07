import { parse as parseYaml } from "yaml";
import type {
  AdventurePackage,
  QrMapping,
  QrMappingTarget,
} from "./types.js";

function normalizeQrTarget(raw: QrMapping["target"]): QrMappingTarget {
  if (typeof raw === "string") {
    const [type, id] = raw.split(":");
    if ((type === "room" || type === "object") && id) {
      return { type, id };
    }
    throw new Error(`Invalid QR target shorthand: ${raw}`);
  }
  return raw;
}

export function parseAdventurePackage(yamlText: string): AdventurePackage {
  const doc = parseYaml(yamlText) as AdventurePackage;
  if (!doc?.adventure?.id) {
    throw new Error("Adventure package missing adventure.id");
  }
  doc.rooms ??= [];
  doc.objects ??= [];
  doc.items ??= [];
  doc.monsters ??= [];
  doc.timers ??= [];
  doc.events ??= [];
  doc.conditions ??= [];
  doc.qr_mappings ??= [];

  doc.qr_mappings = doc.qr_mappings.map((m) => ({
    ...m,
    target: normalizeQrTarget(m.target),
  }));

  return doc;
}