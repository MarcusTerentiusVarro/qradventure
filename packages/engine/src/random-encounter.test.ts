import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import {
  applyRandomEncounterVictory,
  buildLingerPresenceSuffix,
  isRandomEncounterExhausted,
  resolveRandomRoomEncounter,
} from "./random-encounter.js";
import { processTimerExpirations } from "./timer-processing.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
  entry_room: yard
rooms:
  - id: yard
    title: Yard
    description: d
    random_encounter:
      monster: krampus
      chance_per_mille: 1000
      linger_timer: ling
      active_flag: foe_here
      gone_flag: foe_gone
      defeated_flag: foe_defeated
objects: []
items: []
monsters:
  - id: krampus
    title: Krampus
    hp: 5
    damage: 5
events:
  - id: done
    actions:
      - type: set_flag
        parameters:
          flag: foe_gone
      - type: clear_flag
        parameters:
          flag: foe_here
      - type: expire_timer
        parameters:
          timer: ling
conditions: []
timers:
  - id: ling
    duration_minutes: 2
    expiration_event: done
qr_mappings: []
`;

describe("resolveRandomRoomEncounter", () => {
  const pkg = parseAdventurePackage(yaml);
  const yard = pkg.rooms[0]!;

  it("spawns on guaranteed roll and starts a 2-minute linger timer", () => {
    const first = resolveRandomRoomEncounter(pkg, createInitialState(), yard);
    expect(first.monsterId).toBe("krampus");
    expect(first.state.world_state.flags.foe_here).toBe(true);
    expect(first.state.world_state.timers.ling?.state).toBe("active");

    const again = resolveRandomRoomEncounter(pkg, first.state, yard);
    expect(again.monsterId).toBe("krampus");
    expect(again.state.world_state.timers.ling?.expires_at).toBe(
      first.state.world_state.timers.ling?.expires_at,
    );
  });

  it("clears the foe and never rolls again after linger expires", () => {
    let state = resolveRandomRoomEncounter(pkg, createInitialState(), yard).state;
    state.world_state.timers.ling = {
      state: "active",
      expires_at: new Date(Date.now() - 500).toISOString(),
    };
    state = processTimerExpirations(pkg, state);
    expect(state.world_state.flags.foe_gone).toBe(true);
    expect(state.world_state.flags.foe_here).toBeFalsy();

    const after = resolveRandomRoomEncounter(pkg, state, yard);
    expect(after.monsterId).toBeNull();
  });

  it("stops after gone_flag", () => {
    const state = createInitialState();
    state.world_state.flags.foe_gone = true;
    expect(isRandomEncounterExhausted(state, yard.random_encounter!)).toBe(true);
    const result = resolveRandomRoomEncounter(pkg, state, yard);
    expect(result.monsterId).toBeNull();
  });

  it("applyRandomEncounterVictory sets defeated_flag and clears active_flag", () => {
    let state = resolveRandomRoomEncounter(pkg, createInitialState(), yard).state;
    expect(state.world_state.flags.foe_here).toBe(true);
  const config = yard.random_encounter!;
  state = applyRandomEncounterVictory(state, yard, "krampus");
    expect(state.world_state.flags.foe_here).toBe(false);
    expect(state.world_state.flags.foe_defeated).toBe(true);
    expect(isRandomEncounterExhausted(state, config)).toBe(true);
    expect(resolveRandomRoomEncounter(pkg, state, yard).monsterId).toBeNull();
  });
});

describe("buildLingerPresenceSuffix", () => {
  const pkg = parseAdventurePackage(yaml);
  const config = pkg.rooms[0]!.random_encounter!;

  it("uses custom template from package", () => {
    const custom = {
      ...config,
      linger_presence_suffix: "{foe} vár még {minutes} percig.",
    };
    const state = createInitialState();
    state.world_state.timers.ling = {
      state: "active",
      expires_at: new Date(Date.now() + 90_000).toISOString(),
    };
    const text = buildLingerPresenceSuffix(pkg, state, custom, "Krampus");
    expect(text).toContain("Krampus vár még 2 percig.");
  });
});