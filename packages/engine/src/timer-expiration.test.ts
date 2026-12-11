import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { createInitialState, executeEvents } from "./events.js";
import { processTimerExpirations } from "./timer-processing.js";
import { GameRuntime } from "./runtime.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
rooms: []
objects: []
items: []
timers:
  - id: alarm
    duration_minutes: 1
    expiration_event: alarm_done
events:
  - id: arm
    actions:
      - type: start_timer
        parameters:
          timer: alarm
  - id: alarm_done
    actions:
      - type: set_flag
        parameters:
          flag: alarm_fired
      - type: modify_score
        parameters:
          amount: 5
      - type: expire_timer
        parameters:
          timer: alarm
conditions: []
qr_mappings: []
monsters: []
`;

describe("processTimerExpirations", () => {
  const pkg = parseAdventurePackage(yaml);

  it("runs expiration_event when clock is past expires_at", () => {
    let state = executeEvents(pkg, createInitialState(), ["arm"]);
    state.world_state.timers.alarm = {
      state: "active",
      expires_at: new Date(Date.now() - 500).toISOString(),
    };

    state = processTimerExpirations(pkg, state);

    expect(state.world_state.flags.alarm_fired).toBe(true);
    expect(state.player_state.score).toBe(5);
    expect(state.world_state.timers.alarm?.state).toBe("expired");
  });

  it("is invoked from GameRuntime on buildView", () => {
    let state = executeEvents(pkg, createInitialState(), ["arm"]);
    state.world_state.timers.alarm = {
      state: "active",
      expires_at: new Date(Date.now() - 500).toISOString(),
    };
    const now = new Date().toISOString();
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1",
      created_at: now,
      last_played_at: now,
      state,
    });
    const view = rt.buildView();
    expect(view.flags.alarm_fired).toBe(true);
    expect(view.score).toBe(5);
    expect(view.dev_timers.find((t) => t.id === "alarm")?.state).toBe("expired");
  });
});