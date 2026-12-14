import { normalizeDiscoveredRooms, normalizeScannedObjects } from "./player-map.js";
import type { AdventurePackage, EventDefinition, StateStore } from "./types.js";
import { runCombatEncounter } from "./combat-runner.js";
import {
  expireTimerInstance,
  startTimerInstance,
  stopTimerInstance,
} from "./timers.js";

export const MAX_HP = 10;
const DEFAULT_DAMAGE = 1;
const MIN_DAMAGE = 0;

export function cloneState(state: StateStore): StateStore {
  const timers: StateStore["world_state"]["timers"] = {};
  for (const [k, v] of Object.entries(state.world_state.timers)) {
    timers[k] = { ...v };
  }
  return {
    world_state: {
      inventory: [...state.world_state.inventory],
      flags: { ...state.world_state.flags },
      timers,
      encounter_nonce: state.world_state.encounter_nonce ?? 0,
      discovered_rooms: [...normalizeDiscoveredRooms(state)],
      scanned_objects: [...normalizeScannedObjects(state)],
    },
    player_state: { ...state.player_state },
  };
}

export function executeEvent(
  pkg: AdventurePackage,
  state: StateStore,
  eventId: string,
): StateStore {
  const event = pkg.events.find((e) => e.id === eventId);
  if (!event) {
    throw new Error(`Unknown event: ${eventId}`);
  }
  const baseline = cloneState(state);
  let next = cloneState(state);
  try {
    for (const action of event.actions) {
      next = applyAction(pkg, next, action);
    }
    return next;
  } catch {
    return baseline;
  }
}

export function executeEvents(
  pkg: AdventurePackage,
  state: StateStore,
  eventIds: string[],
): StateStore {
  return eventIds.reduce((s, id) => executeEvent(pkg, s, id), state);
}

function applyAction(
  pkg: AdventurePackage,
  state: StateStore,
  action: EventDefinition["actions"][number],
): StateStore {
  const params = action.parameters ?? {};
  const next = cloneState(state);

  switch (action.type) {
    case "add_item": {
      const item = params.item as string;
      if (!pkg.items.some((i) => i.id === item)) {
        throw new Error(`Unknown item in add_item: ${item}`);
      }
      if (!next.world_state.inventory.includes(item)) {
        next.world_state.inventory.push(item);
      }
      return next;
    }
    case "remove_item": {
      const item = params.item as string;
      next.world_state.inventory = next.world_state.inventory.filter((i) => i !== item);
      return next;
    }
    case "set_flag": {
      const flag = params.flag as string;
      next.world_state.flags[flag] = true;
      return next;
    }
    case "clear_flag": {
      const flag = params.flag as string;
      next.world_state.flags[flag] = false;
      return next;
    }
    case "modify_hp": {
      const amount = params.amount as number;
      next.player_state.hp = clamp(next.player_state.hp + amount, 0, MAX_HP);
      return next;
    }
    case "restore_hp": {
      next.player_state.hp = MAX_HP;
      return next;
    }
    case "modify_damage": {
      const amount = params.amount as number;
      next.player_state.damage = Math.max(MIN_DAMAGE, next.player_state.damage + amount);
      return next;
    }
    case "modify_score": {
      const amount = params.amount as number;
      next.player_state.score += amount;
      return next;
    }
    case "start_timer":
      return startTimerInstance(pkg, next, params.timer as string);
    case "stop_timer":
      return stopTimerInstance(next, params.timer as string);
    case "expire_timer":
      return expireTimerInstance(next, params.timer as string);
    case "move_to_room": {
      const room = params.room as string;
      if (!pkg.rooms.some((r) => r.id === room)) {
        throw new Error(`Unknown room in move_to_room: ${room}`);
      }
      next.player_state.current_room = room;
      return next;
    }
    case "start_combat": {
      const monster = params.monster as string;
      const result = runCombatEncounter(pkg, next, monster);
      if (!result.ok) {
        throw new Error(`Combat failed: ${monster}`);
      }
      return result.state;
    }
    default:
      throw new Error(`Unsupported action type: ${action.type}`);
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function createInitialState(): StateStore {
  return {
    world_state: {
      inventory: [],
      flags: {},
      timers: {},
      encounter_nonce: 0,
      discovered_rooms: [],
      scanned_objects: [],
    },
    player_state: {
      current_room: null,
      hp: MAX_HP,
      damage: DEFAULT_DAMAGE,
      score: 0,
    },
  };
}