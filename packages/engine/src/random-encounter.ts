import type { AdventurePackage, RoomDefinition, RoomRandomEncounter, StateStore } from "./types.js";
import { findMonster } from "./combat.js";
import { adventureIsHungarian } from "./locale.js";
import { startTimerInstance } from "./timers.js";

function deterministicRoll(nonce: number, salt: string): number {
  let h = nonce;
  for (let i = 0; i < salt.length; i += 1) {
    h = (h * 33 + salt.charCodeAt(i)) >>> 0;
  }
  return h % 1000;
}

export function wholeMinutesRemaining(expiresAtIso: string, nowMs = Date.now()): number {
  const expires = Date.parse(expiresAtIso);
  if (Number.isNaN(expires)) {
    return 0;
  }
  const ms = Math.max(0, expires - nowMs);
  if (ms === 0) {
    return 0;
  }
  return Math.ceil(ms / 60_000);
}

/** After the player wins combat against a room’s random foe, stop future spawns and object blocks. */
export function applyRandomEncounterVictory(
  state: StateStore,
  room: RoomDefinition,
  monsterId: string,
): StateStore {
  const config = room.random_encounter;
  if (!config || config.monster !== monsterId) {
    return state;
  }
  const flags = { ...state.world_state.flags };
  if (config.defeated_flag) {
    flags[config.defeated_flag] = true;
  }
  flags[config.active_flag] = false;
  return {
    ...state,
    world_state: {
      ...state.world_state,
      flags,
    },
  };
}

export function isRandomEncounterExhausted(
  state: StateStore,
  config: RoomRandomEncounter,
): boolean {
  if (state.world_state.flags[config.gone_flag]) {
    return true;
  }
  if (config.defeated_flag && state.world_state.flags[config.defeated_flag]) {
    return true;
  }
  return false;
}

function ensureLingerTimerRunning(
  pkg: AdventurePackage,
  state: StateStore,
  config: RoomRandomEncounter,
): StateStore {
  const inst = state.world_state.timers[config.linger_timer];
  if (inst?.state === "active") {
    return state;
  }
  return startTimerInstance(pkg, state, config.linger_timer);
}

/** Monster id if an encounter should block room entry, or null to enter normally. */
export function resolveRandomRoomEncounter(
  pkg: AdventurePackage,
  state: StateStore,
  room: RoomDefinition,
): { state: StateStore; monsterId: string | null } {
  const config = room.random_encounter;
  if (!config) {
    return { state, monsterId: null };
  }
  if (isRandomEncounterExhausted(state, config)) {
    return { state, monsterId: null };
  }
  if (!findMonster(pkg, config.monster)) {
    return { state, monsterId: null };
  }

  if (state.world_state.flags[config.active_flag]) {
    return {
      state: ensureLingerTimerRunning(pkg, state, config),
      monsterId: config.monster,
    };
  }

  const chance = config.chance_per_mille ?? 300;
  const nonce = state.world_state.encounter_nonce ?? 0;
  const roll = deterministicRoll(nonce, `${room.id}:random`);
  const nextState: StateStore = {
    ...state,
    world_state: {
      ...state.world_state,
      encounter_nonce: nonce + 1,
    },
  };

  if (roll >= chance) {
    return { state: nextState, monsterId: null };
  }

  const withActive: StateStore = {
    ...nextState,
    world_state: {
      ...nextState.world_state,
      flags: { ...nextState.world_state.flags, [config.active_flag]: true },
    },
  };
  return {
    state: ensureLingerTimerRunning(pkg, withActive, config),
    monsterId: config.monster,
  };
}

export function getLingerTimerId(
  room: RoomDefinition,
): string | undefined {
  return room.random_encounter?.linger_timer;
}

export function buildLingerPresenceSuffix(
  pkg: AdventurePackage,
  state: StateStore,
  config: RoomRandomEncounter,
  foeTitle: string,
): string {
  const inst = state.world_state.timers[config.linger_timer];
  if (!inst || inst.state !== "active") {
    return "";
  }
  const minutes = wholeMinutesRemaining(inst.expires_at);
  if (minutes <= 0) {
    return "";
  }
  const template = config.linger_presence_suffix?.trim();
  if (template) {
    return ` ${template.replace(/\{minutes\}/g, String(minutes)).replace(/\{foe\}/g, foeTitle)}`;
  }
  if (adventureIsHungarian(pkg)) {
    return ` ${foeTitle} még ${minutes} percig itt marad…`;
  }
  const unit = minutes === 1 ? "minute" : "minutes";
  return ` ${foeTitle} sits there for ${minutes} more ${unit}…`;
}