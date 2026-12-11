import { describe, expect, it } from "vitest";
import { evaluateCondition } from "./conditions.js";
import { createInitialState, executeEvent } from "./events.js";
import { parseAdventurePackage } from "./parse.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
rooms:
  - id: crypt
    title: C
    description: d
objects: []
items: []
timers:
  - id: patrol
    duration_minutes: 60
events:
  - id: start_patrol
    actions:
      - type: start_timer
        parameters:
          timer: patrol
conditions:
  - id: in_crypt
    type: current_room
    parameters:
      room: crypt
  - id: low_hp
    type: hp_at_most
    parameters:
      value: 3
  - id: timer_running
    type: timer_active
    parameters:
      timer: patrol
monsters: []
qr_mappings: []
`;

describe("extended conditions", () => {
  const pkg = parseAdventurePackage(yaml);

  it("evaluates current_room and hp_at_most", () => {
    let state = createInitialState();
    state.player_state.current_room = "crypt";
    state.player_state.hp = 2;
    expect(evaluateCondition(pkg, state, "in_crypt")).toBe(true);
    expect(evaluateCondition(pkg, state, "low_hp")).toBe(true);
  });

  it("evaluates timer_active after start_timer", () => {
    let state = createInitialState();
    state = executeEvent(pkg, state, "start_patrol");
    expect(evaluateCondition(pkg, state, "timer_running")).toBe(true);
  });
});