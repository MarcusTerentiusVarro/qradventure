import { isAccessible } from "./conditions.js";
import {
  computeEffectiveCombatStats,
  effectiveHpToBaseHp,
  findMonster,
  resolveCombat,
  type CombatResult,
} from "./combat.js";
import { cloneState, executeEvents, MAX_HP } from "./events.js";
import { adventureIsHungarian } from "./locale.js";
import type { AdventurePackage, MonsterDefinition, StateStore } from "./types.js";

export interface CombatRunResult {
  state: StateStore;
  combat: CombatResult;
  ok: boolean;
}

function deathRecoveryEventId(pkg: AdventurePackage): string {
  return pkg.adventure.death_recovery_event?.trim() || "player_death";
}

function victoryEventIds(monster: MonsterDefinition): string[] {
  return monster.victory_events?.length ? monster.victory_events : [];
}

function applyBaseHp(state: StateStore, baseHp: number): StateStore {
  return {
    ...state,
    player_state: {
      ...state.player_state,
      hp: Math.min(MAX_HP, Math.max(0, baseHp)),
    },
  };
}

export function runCombatEncounter(
  pkg: AdventurePackage,
  state: StateStore,
  monsterId: string,
  rng: () => number = Math.random,
): CombatRunResult {
  const monster = findMonster(pkg, monsterId);
  if (!monster) {
    throw new Error(`Unknown monster: ${monsterId}`);
  }
  if (!isAccessible(pkg, state, monster.required_condition)) {
    throw new Error(`Monster "${monsterId}" is not available.`);
  }

  const stats = computeEffectiveCombatStats(pkg, state);
  const combat = resolveCombat(
    stats.effectiveDamage,
    stats.effectiveHp,
    monster.damage,
    monster.hp,
    rng,
    adventureIsHungarian(pkg),
  );

  const baseline = cloneState(state);
  let next = cloneState(state);

  try {
    const newBaseHp = effectiveHpToBaseHp(combat.finalEffectivePlayerHp, stats.hpModifier);
    next = applyBaseHp(next, newBaseHp);

    if (combat.outcome === "victory") {
      const events = victoryEventIds(monster);
      if (events.length) {
        next = executeEvents(pkg, next, events);
      } else if (typeof monster.rewards?.score === "number" && monster.rewards.score !== 0) {
        next = {
          ...next,
          player_state: {
            ...next.player_state,
            score: next.player_state.score + monster.rewards!.score!,
          },
        };
      }
    } else {
      const deathId = deathRecoveryEventId(pkg);
      if (!pkg.events.some((e) => e.id === deathId)) {
        throw new Error(`Missing death recovery event: ${deathId}`);
      }
      const roomBeforeDeath = next.player_state.current_room;
      next = executeEvents(pkg, next, [deathId]);
      next = {
        ...next,
        player_state: {
          ...next.player_state,
          current_room: roomBeforeDeath,
        },
      };
    }

    return { state: next, combat, ok: true };
  } catch {
    return { state: baseline, combat, ok: false };
  }
}