import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { assertValidAdventurePackage, validateSaveSlot } from "./validate.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AdventurePackage, SaveSlot, StateStore } from "./types.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

function testSaveSlot(pkg: AdventurePackage, state: StateStore, overrides: Partial<SaveSlot> = {}): SaveSlot {
  const now = new Date().toISOString();
  return {
    save_version: 1,
    adventure_id: pkg.adventure.id,
    adventure_version: pkg.adventure.version,
    created_at: now,
    last_played_at: now,
    state,
    ...overrides,
  };
}

describe("validateSaveSlot", () => {
  const pkg = parseAdventurePackage(pocYaml);
  assertValidAdventurePackage(pkg);

  it("accepts a valid POC save", () => {
    const result = validateSaveSlot(pkg, testSaveSlot(pkg, createInitialState()));
    expect(result.valid).toBe(true);
  });

  it("rejects inventory with unknown items", () => {
    const state = createInitialState();
    state.world_state.inventory.push("phantom_item");
    const result = validateSaveSlot(pkg, testSaveSlot(pkg, state));
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.code).toBe("MISSING_ITEM");
  });

  it("rejects unknown timers and invalid hp", () => {
    const state = createInitialState();
    state.world_state.timers.phantom = {
      state: "active",
      expires_at: new Date().toISOString(),
    };
    state.player_state.hp = 99;
    const result = validateSaveSlot(pkg, testSaveSlot(pkg, state));
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "MISSING_TIMER")).toBe(true);
    expect(result.issues.some((i) => i.message.includes("HP"))).toBe(true);
  });

  it("rejects non-boolean flags", () => {
    const state = createInitialState();
    (state.world_state.flags as Record<string, unknown>).broken = "yes";
    const result = validateSaveSlot(pkg, testSaveSlot(pkg, state));
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.message).toMatch(/Flag "broken"/);
  });
});