import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { createInitialState, executeEvents } from "./events.js";
import { expireTimerInstance, syncTimerStates } from "./timers.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
rooms: []
objects: []
items: []
timers:
  - id: short_wait
    duration_minutes: 0.001
events:
  - id: buff
    actions:
      - type: modify_damage
        parameters:
          amount: 2
      - type: start_timer
        parameters:
          timer: short_wait
  - id: cancel
    actions:
      - type: stop_timer
        parameters:
          timer: short_wait
conditions: []
qr_mappings: []
monsters: []
`;

describe("extended actions", () => {
  const pkg = parseAdventurePackage(yaml);

  it("applies modify_damage and timer lifecycle", () => {
    let state = createInitialState();
    expect(state.player_state.damage).toBe(1);
    state = executeEvents(pkg, state, ["buff"]);
    expect(state.player_state.damage).toBe(3);
    expect(state.world_state.timers.short_wait?.state).toBe("active");

    state = expireTimerInstance(state, "short_wait");
    expect(state.world_state.timers.short_wait?.state).toBe("expired");

    state = executeEvents(pkg, state, ["cancel"]);
    expect(state.world_state.timers.short_wait).toBeUndefined();
  });

  it("syncTimerStates expires by clock", () => {
    let state = executeEvents(pkg, createInitialState(), ["buff"]);
    const inst = state.world_state.timers.short_wait!;
    state.world_state.timers.short_wait = {
      state: "active",
      expires_at: new Date(Date.now() - 1000).toISOString(),
    };
    state = syncTimerStates(state);
    expect(state.world_state.timers.short_wait?.state).toBe("expired");
  });
});