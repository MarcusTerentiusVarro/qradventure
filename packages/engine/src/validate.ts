import type { AdventurePackage } from "./types.js";

export class AdventureValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join("\n"));
    this.name = "AdventureValidationError";
    this.issues = issues;
  }
}

/** Lightweight structural checks for POC authoring (not full spec ch.12). */
export function validateAdventurePackage(pkg: AdventurePackage): void {
  const issues: string[] = [];

  if (pkg.rooms.length === 0) {
    issues.push("Adventure must define at least one room.");
  }

  const roomIds = new Set<string>();
  for (const room of pkg.rooms) {
    if (roomIds.has(room.id)) {
      issues.push(`Duplicate room id: ${room.id}`);
    }
    roomIds.add(room.id);
    for (const oid of room.objects ?? []) {
      if (!pkg.objects.some((o) => o.id === oid)) {
        issues.push(`Room "${room.id}" references unknown object "${oid}".`);
      }
    }
    for (const eid of room.entry_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        issues.push(`Room "${room.id}" references unknown event "${eid}".`);
      }
    }
    if (room.required_condition && !pkg.conditions.some((c) => c.id === room.required_condition)) {
      issues.push(`Room "${room.id}" references unknown condition "${room.required_condition}".`);
    }
  }

  for (const obj of pkg.objects) {
    for (const eid of obj.interaction_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        issues.push(`Object "${obj.id}" references unknown event "${eid}".`);
      }
    }
    for (const variant of obj.description_variants ?? []) {
      if (!pkg.conditions.some((c) => c.id === variant.required_condition)) {
        issues.push(
          `Object "${obj.id}" description variant references unknown condition "${variant.required_condition}".`,
        );
      }
    }
  }

  for (const event of pkg.events) {
    if (!event.actions?.length) {
      issues.push(`Event "${event.id}" must contain at least one action.`);
    }
  }

  for (const mapping of pkg.qr_mappings) {
    const target = mapping.target as { type: string; id: string };
    if (target.type === "room" && !roomIds.has(target.id)) {
      issues.push(`QR mapping "${mapping.id}" targets unknown room "${target.id}".`);
    }
    if (target.type === "object" && !pkg.objects.some((o) => o.id === target.id)) {
      issues.push(`QR mapping "${mapping.id}" targets unknown object "${target.id}".`);
    }
  }

  if (issues.length > 0) {
    throw new AdventureValidationError(issues);
  }
}