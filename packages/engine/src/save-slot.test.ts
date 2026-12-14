import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { parseStoredSaveJson, upgradeLegacySaveSlot } from "./save-slot.js";
import { validateSaveSlot } from "./validate.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "2.0"
  entry_room: start
rooms:
  - id: start
    title: Start
    description: d
objects: []
items: []
monsters: []
events: []
conditions: []
timers: []
qr_mappings: []
`;

describe("save-slot parsing", () => {
  const pkg = parseAdventurePackage(yaml);

  it("upgrades legacy JSON without metadata", () => {
    const legacy = JSON.stringify({
      save_version: 1,
      adventure_id: "t",
      status_message: "old ui text",
      state: createInitialState(),
    });
    const parsed = parseStoredSaveJson(legacy);
    expect(parsed).not.toBeNull();
    const upgraded = upgradeLegacySaveSlot(parsed!, pkg);
    const valid = validateSaveSlot(pkg, upgraded);
    expect(valid.valid).toBe(true);
    expect(upgraded.adventure_version).toBe("2.0");
    expect(upgraded.created_at).toBeTruthy();
  });

  it("rejects saves after package version changes", () => {
    const now = new Date().toISOString();
    const state = createInitialState();
    const result = validateSaveSlot(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1.0",
      created_at: now,
      last_played_at: now,
      state,
    });
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.code).toBe("INCOMPATIBLE_VERSION");
  });
});