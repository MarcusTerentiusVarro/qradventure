import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { validateAdventurePackage } from "./validate.js";

const minimalBroken = `
adventure:
  id: x
  title: X
  version: "1"
rooms:
  - id: r1
    title: R
    description: d
    objects: [missing_obj]
objects: []
items: []
events: []
conditions: []
qr_mappings: []
monsters: []
timers: []
`;

describe("validateAdventurePackage", () => {
  it("reports broken object references with MISSING_OBJECT", () => {
    const pkg = parseAdventurePackage(minimalBroken);
    const result = validateAdventurePackage(pkg);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "MISSING_OBJECT")).toBe(true);
  });

  it("reports invalid action types", () => {
    const yaml = `
adventure:
  id: a
  title: A
  version: "1"
rooms:
  - id: r1
    title: R
    description: d
objects: []
items: []
events:
  - id: e1
    actions:
      - type: teleport_moon
        parameters: {}
conditions: []
qr_mappings: []
monsters: []
timers: []
`;
    const pkg = parseAdventurePackage(yaml);
    const result = validateAdventurePackage(pkg);
    expect(result.issues.some((i) => i.code === "INVALID_ACTION_TYPE")).toBe(true);
  });

  it("names missing interaction event id and studio hint on objects", () => {
    const yaml = `
adventure:
  id: a
  title: A
  version: "1"
rooms:
  - id: r1
    title: R
    description: d
objects:
  - id: doboz
    title: Doboz
    description: d
    interaction_events: [open_box]
items: []
events: []
conditions: []
qr_mappings:
  - id: qr_r1
    code: R1
    target: { type: room, id: r1 }
monsters: []
timers: []
`;
    const pkg = parseAdventurePackage(yaml);
    const result = validateAdventurePackage(pkg);
    const issue = result.issues.find((i) => i.code === "MISSING_EVENT");
    expect(issue?.message).toBe('Object "Doboz" references unknown event: open_box');
    expect(issue!.hint).toMatch(/Objects/i);
  });
});