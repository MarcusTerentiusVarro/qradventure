import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { objectInteractionGateConditions, objectInteractionGateOpen } from "./object-gate.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const yaml = `
adventure: { id: t, title: T, version: "1", entry_room: start }
rooms:
  - id: start
    title: Start
    description: d
  - id: dark_lab
    title: Dark lab
    description: dark
    required_condition: lights_on
    objects: [gizmo]
  - id: hall
    title: Hall
    description: h
    objects: [box]
objects:
  - id: gizmo
    title: Gizmo
    description: Lab device.
    interaction_events: [power_on]
  - id: box
    title: Box
    description: A box.
    required_condition: has_key
    interaction_events: [open_box]
items:
  - id: key
    title: key
events:
  - id: power_on
    actions:
      - type: set_flag
        parameters: { flag: powered }
  - id: open_box
    actions:
      - type: set_flag
        parameters: { flag: opened }
conditions:
  - id: lights_on
    type: flag_equals
    parameters: { flag: lights_on, value: true }
  - id: has_key
    type: inventory_contains
    parameters: { item: key }
monsters: []
timers: []
qr_mappings:
  - id: start_qr
    code: START
    target: { type: room, id: start }
  - id: hall_qr
    code: HALL
    target: { type: room, id: hall }
  - id: dark_qr
    code: DARK
    target: { type: room, id: dark_lab }
  - id: box_qr
    code: BOX
    target: { type: object, id: box }
  - id: gizmo_qr
    code: GIZMO
    target: { type: object, id: gizmo }
`;

describe("object gate inheritance and remote scan", () => {
  const pkg = parseAdventurePackage(yaml);
  assertValidAdventurePackage(pkg);
  const gizmo = pkg.objects.find((o) => o.id === "gizmo")!;
  const box = pkg.objects.find((o) => o.id === "box")!;

  it("inherits room required_condition when object has no own gate", () => {
    expect(objectInteractionGateConditions(pkg, gizmo)).toEqual(["lights_on"]);
    const dark = createInitialState();
    expect(objectInteractionGateOpen(pkg, dark, gizmo)).toBe(false);
    dark.world_state.flags.lights_on = true;
    expect(objectInteractionGateOpen(pkg, dark, gizmo)).toBe(true);
  });

  it("uses object gate when hosting room has no gate", () => {
    expect(objectInteractionGateConditions(pkg, box)).toEqual(["has_key"]);
  });

  it("allows scanning object QR without entering the hosting room first", () => {
    const state = createInitialState();
    state.player_state.current_room = "start";
    state.world_state.flags.lights_on = true;
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const scan = rt.handleQrPayload("GIZMO");
    expect(scan.ok).toBe(true);
    expect(scan.view.scene).toBe("object");
    expect(scan.view.flags.powered).toBe(true);
    expect(scan.view.room_id).toBe("start");
  });

  it("blocks inherited room gate on remote object scan", () => {
    const state = createInitialState();
    state.player_state.current_room = "start";
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const scan = rt.handleQrPayload("GIZMO");
    expect(scan.ok).toBe(true);
    expect(scan.view.flags.powered).toBeUndefined();
  });
});

const monsterYaml = `
adventure: { id: m, title: M, version: "1", entry_room: start, language: hu }
rooms:
  - id: start
    title: Start
    description: d
  - id: vault
    title: Vault
    description: v
    blocking_encounter: imp
    object_monster_blocked_message: "Custom: {foe} blocks {room}."
    objects: [chest]
  - id: warehouse
    title: Warehouse
    description: w
  - id: cave
    title: Cave
    description: c
    objects: [gem]
    random_encounter:
      monster: bat
      chance_per_mille: 1000
      linger_timer: bat_linger
      active_flag: bat_here
      gone_flag: bat_gone
objects:
  - id: chest
    title: Chest
    description: Locked chest.
    interaction_events: [loot]
  - id: gem
    title: Gem
    description: Shiny gem.
    interaction_events: [take_gem]
items: []
events:
  - id: loot
    actions: [{ type: set_flag, parameters: { flag: looted } }]
  - id: take_gem
    actions: [{ type: set_flag, parameters: { flag: gem_taken } }]
conditions:
  - id: imp_lurks
    type: flag_equals
    parameters: { flag: imp_alive, value: true }
monsters:
  - id: imp
    title: Imp
    hp: 1
    damage: 1
    required_condition: imp_lurks
  - id: bat
    title: Bat
    hp: 1
    damage: 1
timers:
  - id: bat_linger
    duration_minutes: 10
    on_expire:
      actions: [{ type: set_flag, parameters: { flag: bat_gone, value: true } }]
qr_mappings:
  - id: start_qr
    code: START
    target: { type: room, id: start }
  - id: vault_qr
    code: VAULT
    target: { type: room, id: vault }
  - id: warehouse_qr
    code: WH
    target: { type: room, id: warehouse }
  - id: cave_qr
    code: CAVE
    target: { type: room, id: cave }
  - id: chest_qr
    code: CHEST
    target: { type: object, id: chest }
  - id: gem_qr
    code: GEM
    target: { type: object, id: gem }
`;

describe("object blocked by room monster", () => {
  const pkg = parseAdventurePackage(monsterYaml);
  assertValidAdventurePackage(pkg);
  const chest = pkg.objects.find((o) => o.id === "chest")!;
  const gem = pkg.objects.find((o) => o.id === "gem")!;

  it("blocks interaction when blocking monster is active", () => {
    const state = createInitialState();
    state.world_state.flags.imp_alive = true;
    expect(objectInteractionGateOpen(pkg, state, chest)).toBe(false);
  });

  it("allows interaction after blocking guard condition clears", () => {
    const state = createInitialState();
    state.world_state.flags.imp_alive = false;
    expect(objectInteractionGateOpen(pkg, state, chest)).toBe(true);
  });

  it("shows custom monster-block message on object scan", () => {
    const state = createInitialState();
    state.world_state.flags.imp_alive = true;
    state.player_state.current_room = "start";
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "m",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const scan = rt.handleQrPayload("CHEST");
    expect(scan.ok).toBe(true);
    expect(scan.view.focused_object?.description).toMatch(/Custom: Imp blocks Vault/);
    expect(scan.view.flags.looted).toBeUndefined();
  });

  it("blocks gem when random encounter active_flag is set", () => {
    const state = createInitialState();
    state.world_state.flags.bat_here = true;
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "m",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const scan = rt.handleQrPayload("GEM");
    expect(scan.ok).toBe(true);
    expect(scan.view.focused_object?.description).toMatch(/Szörny van a helyiségben \(Bat\)/);
    expect(scan.view.flags.gem_taken).toBeUndefined();
  });

  it("allows gem scan when random encounter is exhausted", () => {
    const state = createInitialState();
    state.world_state.flags.bat_here = true;
    state.world_state.flags.bat_gone = true;
    expect(objectInteractionGateOpen(pkg, state, gem)).toBe(true);
  });
});