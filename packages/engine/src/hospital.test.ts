import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { HOSPITAL_RECOVERY_NARRATIVE, NEEDS_HOSPITAL_MESSAGE } from "./hospital.js";
import { runCombatEncounter } from "./combat-runner.js";
import { createInitialState } from "./events.js";

const yaml = `
adventure:
  id: t
  title: T
  version: "1"
  entry_room: yard
  death_recovery_event: player_death
  hospital_room: ward
  hospital_recovery_event: hospital_recovery
rooms:
  - id: yard
    title: Yard
    description: d
  - id: ward
    title: Ward
    description: Care.
    entry_events:
      - infirmary_rest
objects: []
items: []
monsters:
  - id: bug
    title: Bug
    hp: 20
    damage: 9
events:
  - id: player_death
    actions:
      - type: set_flag
        parameters:
          flag: needs_hospital
  - id: hospital_recovery
    actions:
      - type: restore_hp
        parameters: {}
      - type: clear_flag
        parameters:
          flag: needs_hospital
  - id: infirmary_rest
    actions:
      - type: restore_hp
        parameters: {}
conditions: []
timers: []
qr_mappings:
  - id: yard_qr
    code: YARD
    target:
      type: room
      id: yard
  - id: ward_qr
    code: WARD
    target:
      type: room
      id: ward
`;

function testSave(pkg: ReturnType<typeof parseAdventurePackage>, state: ReturnType<typeof createInitialState>) {
  const now = new Date().toISOString();
  return {
    save_version: 1 as const,
    adventure_id: pkg.adventure.id,
    adventure_version: pkg.adventure.version,
    created_at: now,
    last_played_at: now,
    state,
  };
}

describe("hospital recovery", () => {
  const pkg = parseAdventurePackage(yaml);

  it("clears battle log on the next QR read", () => {
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    (rt as unknown as { combatLog: string[] | null }).combatLog = ["You strike for 2 damage."];
    const next = rt.handleQrPayload("YARD");
    expect(next.view.combat_log).toBeNull();
  });

  it("blocks non-hospital QR while needs_hospital", () => {
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    let state = createInitialState();
    state.world_state.flags.needs_hospital = true;
    state.player_state.hp = 0;
    state.player_state.current_room = "yard";
    const hurt = new GameRuntime(pkg, testSave(pkg, state));
    const blocked = hurt.handleQrPayload("YARD");
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toBe(NEEDS_HOSPITAL_MESSAGE);
    expect(blocked.view.room_id).toBe("yard");
  });

  it("recovers only via hospital room QR", () => {
    let state = createInitialState();
    state.world_state.flags.needs_hospital = true;
    state.player_state.hp = 0;
    state.player_state.current_room = "yard";
    const rt = new GameRuntime(pkg, testSave(pkg, state));
    const ok = rt.handleQrPayload("WARD");
    expect(ok.ok).toBe(true);
    expect(ok.view.needs_hospital_recovery).toBe(false);
    expect(ok.view.hp).toBe(10);
    expect(ok.view.room_id).toBe("ward");
  });

  it("repairs legacy saves that teleported to hospital while needs_hospital", () => {
    const state = createInitialState();
    state.world_state.flags.needs_hospital = true;
    state.player_state.current_room = "ward";
    const rt = new GameRuntime(pkg, testSave(pkg, state));
    expect(rt.buildView().room_id).toBeNull();
    expect(rt.buildView().status_message).toBe("");
    expect(rt.buildView().room_description).toBe(HOSPITAL_RECOVERY_NARRATIVE);
  });

  it("scanning another QR while in encounter does not enter guarded room", () => {
    const blockYaml = `
adventure: { id: t2, title: T, version: "1", entry_room: start }
rooms:
  - id: start
    title: Start
    description: d
  - id: vault
    title: Vault
    description: d
    blocking_encounter: imp
objects: []
items: []
monsters:
  - id: imp
    title: Imp
    hp: 1
    damage: 0
    victory_events: [win]
events:
  - id: win
    actions:
      - type: set_flag
        parameters: { flag: won }
conditions: []
timers: []
qr_mappings:
  - id: start_qr
    code: START
    target:
      type: room
      id: start
`;
    const blockPkg = parseAdventurePackage(blockYaml);
    const rt = new GameRuntime(blockPkg);
    rt.enterEntryRoom();
    expect(rt.buildView().room_id).toBe("start");
    rt.enterRoom("vault");
    expect(rt.buildView().scene).toBe("encounter");
    rt.handleQrPayload("START");
    expect(rt.buildView().room_id).toBe("start");
    expect(rt.buildView().scene).toBe("room");
  });

  it("restores HP when entering the hospital room while not needing recovery", () => {
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    let state = rt.toSaveSlot().state;
    state.player_state.hp = 3;
    state.player_state.current_room = "yard";
    const hurt = new GameRuntime(pkg, testSave(pkg, state));
    const visit = hurt.enterRoom("ward");
    expect(visit.ok).toBe(true);
    expect(visit.view.hp).toBe(10);
    expect(visit.view.needs_hospital_recovery).toBe(false);
  });

  it("death event does not move the player", () => {
    const state = createInitialState();
    state.player_state.current_room = "yard";
    state.player_state.hp = 1;
    const result = runCombatEncounter(pkg, state, "bug", () => 0);
    expect(result.combat.outcome).toBe("defeat");
    expect(result.state.player_state.current_room).toBe("yard");
    expect(result.state.world_state.flags.needs_hospital).toBe(true);
    expect(result.state.player_state.hp).toBe(0);
  });
});