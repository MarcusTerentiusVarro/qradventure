import { describe, expect, it } from "vitest";
import { resolveEncounterHint } from "./encounter-copy.js";
import { parseAdventurePackage } from "./parse.js";

describe("resolveEncounterHint", () => {
  it("uses adventure copy when set", () => {
    const pkg = parseAdventurePackage(`
adventure: { id: t, title: T, version: "1", encounter_hint: "Egyedi tipp." }
rooms: []
objects: []
items: []
monsters: []
events: []
conditions: []
timers: []
qr_mappings: []
`);
    expect(resolveEncounterHint(pkg)).toBe("Egyedi tipp.");
  });

  it("defaults by language", () => {
    const hu = parseAdventurePackage(`
adventure: { id: t, title: T, version: "1", language: hu }
rooms: []
objects: []
items: []
monsters: []
events: []
conditions: []
timers: []
qr_mappings: []
`);
    expect(resolveEncounterHint(hu)).toMatch(/Másik QR-kóddal/);
  });
});