import { describe, expect, it } from "vitest";
import {
  attackDamage,
  computeEffectiveCombatStats,
  damageRollRange,
  damageVarianceSpan,
  resolveCombat,
} from "./combat.js";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";

describe("damage variance", () => {
  it("uses 20% span with minimum swing of 1", () => {
    expect(damageVarianceSpan(5)).toBe(1);
    expect(damageRollRange(5)).toEqual({ min: 4, max: 6 });
    expect(damageVarianceSpan(7)).toBe(1);
    expect(damageRollRange(7)).toEqual({ min: 6, max: 8 });
    expect(damageVarianceSpan(2)).toBe(1);
    expect(damageRollRange(2)).toEqual({ min: 1, max: 3 });
  });

  it("never rolls below 1 damage", () => {
    for (let i = 0; i < 20; i += 1) {
      expect(attackDamage(2, () => i / 20)).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("resolveCombat", () => {
  it("ends in victory with fixed high rolls", () => {
    const result = resolveCombat(5, 10, 2, 8, () => 0);
    expect(result.outcome).toBe("victory");
    expect(result.finalEffectivePlayerHp).toBeGreaterThan(0);
  });
});

describe("item modifiers in UI stats", () => {
  const yaml = `
adventure: { id: t, title: T, version: "1", entry_room: start }
rooms: [{ id: start, title: Start, description: d }]
qr_mappings:
  - id: start_qr
    code: START
    target: { type: room, id: start }
objects: []
items:
  - id: charm
    title: Charm
    modifiers: { hp: 2, damage: 3 }
monsters: []
events: []
conditions: []
timers: []
`;

  it("computeEffectiveCombatStats adds inventory modifiers", () => {
    const pkg = parseAdventurePackage(yaml);
    const state = createInitialState();
    state.player_state.hp = 4;
    state.player_state.damage = 1;
    state.world_state.inventory = ["charm"];
    const stats = computeEffectiveCombatStats(pkg, state);
    expect(stats.effectiveHp).toBe(6);
    expect(stats.effectiveDamage).toBe(4);
  });

  it("GameView hp and damage match effective combat stats", () => {
    const pkg = parseAdventurePackage(yaml);
    const state = createInitialState();
    state.player_state.hp = 0;
    state.world_state.inventory = ["charm"];
    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const view = rt.enterEntryRoom().view;
    expect(view.hp).toBe(2);
    expect(view.damage).toBe(4);
  });
});