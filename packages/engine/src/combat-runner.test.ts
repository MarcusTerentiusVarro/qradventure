import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { createInitialState } from "./events.js";
import { runCombatEncounter } from "./combat-runner.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
  death_recovery_event: player_death
  hospital_room: ward
rooms:
  - id: ward
    title: Ward
    description: Rest.
objects: []
items: []
monsters:
  - id: bug
    title: Bug
    hp: 20
    damage: 9
    victory_events:
      - win_bug
events:
  - id: win_bug
    actions:
      - type: set_flag
        parameters:
          flag: bug_dead
  - id: player_death
    actions:
      - type: set_flag
        parameters:
          flag: needs_hospital
conditions: []
timers: []
qr_mappings: []
`;

describe("runCombatEncounter", () => {
  const pkg = parseAdventurePackage(yaml);

  it("runs death event on defeat without moving the player", () => {
    const state = createInitialState();
    state.player_state.current_room = "somewhere";
    state.player_state.hp = 1;
    const result = runCombatEncounter(pkg, state, "bug", () => 0);
    expect(result.ok).toBe(true);
    expect(result.combat.outcome).toBe("defeat");
    expect(result.state.player_state.current_room).toBe("somewhere");
    expect(result.state.world_state.flags.needs_hospital).toBe(true);
    expect(result.state.player_state.hp).toBe(0);
  });
});