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
  it("reports broken object references", () => {
    const pkg = parseAdventurePackage(minimalBroken);
    expect(() => validateAdventurePackage(pkg)).toThrow(/missing_obj/);
  });
});