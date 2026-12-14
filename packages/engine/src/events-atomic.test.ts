import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { cloneState, createInitialState, executeEvent } from "./events.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
rooms: []
objects: []
items:
  - id: good_item
    title: G
events:
  - id: broken
    actions:
      - type: add_item
        parameters:
          item: good_item
      - type: add_item
        parameters:
          item: missing_item
conditions: []
qr_mappings: []
monsters: []
timers: []
`;

describe("event atomicity", () => {
  it("rolls back all actions when one fails", () => {
    const pkg = parseAdventurePackage(yaml);
    const before = createInitialState();
    const after = executeEvent(pkg, before, "broken");
    expect(after.world_state.inventory).toHaveLength(0);
    expect(after).toEqual(before);
  });

  it("cloneState is independent", () => {
    const a = createInitialState();
    a.world_state.inventory.push("x");
    const b = cloneState(a);
    b.world_state.inventory.push("y");
    expect(a.world_state.inventory).toHaveLength(1);
    expect(b.world_state.inventory).toHaveLength(2);
  });
});