import type { AdventurePackage, ItemDefinition, MonsterDefinition, StateStore } from "./types.js";
import { MAX_HP } from "./events.js";

export type CombatOutcome = "victory" | "defeat";

export interface CombatResult {
  outcome: CombatOutcome;
  finalEffectivePlayerHp: number;
  rounds: number;
  log: string[];
}

function clampHp(n: number, max: number): number {
  return Math.min(max, Math.max(0, n));
}

/** ±20% of base damage, rounded; span is at least 1. */
export function damageVarianceSpan(baseDamage: number): number {
  return Math.max(1, Math.round(baseDamage * 0.2));
}

export function damageRollRange(baseDamage: number): { min: number; max: number } {
  const span = damageVarianceSpan(baseDamage);
  return {
    min: Math.max(1, baseDamage - span),
    max: baseDamage + span,
  };
}

export function attackDamage(baseDamage: number, rng: () => number): number {
  const { min, max } = damageRollRange(baseDamage);
  if (max <= min) {
    return min;
  }
  return min + Math.floor(rng() * (max - min + 1));
}

export function computeItemModifiers(
  pkg: AdventurePackage,
  state: StateStore,
): { hp: number; damage: number } {
  let hp = 0;
  let damage = 0;
  for (const itemId of state.world_state.inventory) {
    const item = pkg.items.find((i) => i.id === itemId) as ItemDefinition | undefined;
    if (!item?.modifiers) {
      continue;
    }
    if (typeof item.modifiers.hp === "number") {
      hp = Math.max(hp, item.modifiers.hp);
    }
    if (typeof item.modifiers.damage === "number") {
      damage = Math.max(damage, item.modifiers.damage);
    }
  }
  return { hp, damage };
}

export function computeEffectiveCombatStats(pkg: AdventurePackage, state: StateStore) {
  const mods = computeItemModifiers(pkg, state);
  const effectiveMaxHp = MAX_HP + mods.hp;
  const effectiveHp = clampHp(state.player_state.hp + mods.hp, effectiveMaxHp);
  const effectiveDamage = Math.max(0, state.player_state.damage + mods.damage);
  return {
    effectiveHp,
    effectiveDamage,
    effectiveMaxHp,
    hpModifier: mods.hp,
    damageModifier: mods.damage,
  };
}

export function effectiveHpToBaseHp(
  finalEffectiveHp: number,
  hpModifier: number,
): number {
  return clampHp(finalEffectiveHp - hpModifier, MAX_HP);
}

export function resolveCombat(
  playerDamage: number,
  playerHp: number,
  monsterDamage: number,
  monsterHp: number,
  rng: () => number = Math.random,
  hungarian = false,
): CombatResult {
  let pHp = playerHp;
  let mHp = monsterHp;
  const log: string[] = [];
  let rounds = 0;

  while (pHp > 0 && mHp > 0) {
    rounds += 1;
    const playerHit = attackDamage(playerDamage, rng);
    mHp -= playerHit;
    log.push(
      hungarian
        ? mHp <= 0
          ? `Találsz ${playerHit} sebzésért (az ellenfél elesik).`
          : `Találsz ${playerHit} sebzésért (ellenfél hátralévő ÉP: ${Math.max(0, mHp)}).`
        : `You strike for ${playerHit} damage (${mHp <= 0 ? "foe falls" : `${Math.max(0, mHp)} HP left`}).`,
    );
    if (mHp <= 0) {
      return { outcome: "victory", finalEffectivePlayerHp: pHp, rounds, log };
    }

    const monsterHit = attackDamage(monsterDamage, rng);
    pHp -= monsterHit;
    log.push(
      hungarian
        ? pHp <= 0
          ? `Az ellenfél ${monsterHit} sebzést okoz (elesel).`
          : `Az ellenfél ${monsterHit} sebzést okoz (hátralévő ÉP: ${pHp}).`
        : `The foe hits for ${monsterHit} damage (${pHp <= 0 ? "you fall" : `${pHp} HP left`}).`,
    );
    if (pHp <= 0) {
      return { outcome: "defeat", finalEffectivePlayerHp: 0, rounds, log };
    }
  }

  return {
    outcome: pHp > 0 ? "victory" : "defeat",
    finalEffectivePlayerHp: Math.max(0, pHp),
    rounds,
    log,
  };
}

export function findMonster(pkg: AdventurePackage, monsterId: string): MonsterDefinition | undefined {
  return pkg.monsters.find((m) => m.id === monsterId) as MonsterDefinition | undefined;
}