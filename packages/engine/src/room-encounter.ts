import { isAccessible } from "./conditions.js";
import { findMonster } from "./combat.js";
import { isRandomEncounterExhausted } from "./random-encounter.js";
import type { AdventurePackage, MonsterDefinition, RoomDefinition, StateStore } from "./types.js";

export function getBlockingMonster(
  pkg: AdventurePackage,
  state: StateStore,
  room: RoomDefinition,
): MonsterDefinition | null {
  const monsterId = room.blocking_encounter;
  if (!monsterId) {
    return null;
  }
  const monster = findMonster(pkg, monsterId);
  if (!monster) {
    return null;
  }
  if (!isAccessible(pkg, state, monster.required_condition)) {
    return null;
  }
  return monster;
}

/** Foe still blocking this room (fixed guard or active random encounter). */
export function getRoomMonsterBlockingAccess(
  pkg: AdventurePackage,
  state: StateStore,
  room: RoomDefinition,
): MonsterDefinition | null {
  const blocker = getBlockingMonster(pkg, state, room);
  if (blocker) {
    return blocker;
  }
  const config = room.random_encounter;
  if (!config || isRandomEncounterExhausted(state, config)) {
    return null;
  }
  if (!state.world_state.flags[config.active_flag]) {
    return null;
  }
  return findMonster(pkg, config.monster) ?? null;
}

export function defeatedMonsterNote(
  pkg: AdventurePackage,
  room: RoomDefinition,
): string | null {
  const monsterId = room.blocking_encounter;
  if (!monsterId) {
    return null;
  }
  const monster = findMonster(pkg, monsterId);
  return monster?.defeated_description?.trim() || null;
}