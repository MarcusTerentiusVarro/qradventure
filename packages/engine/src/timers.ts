import type { AdventurePackage, StateStore, TimerInstance } from "./types.js";
import { computeTimerExpiresAt } from "./timer-schedule.js";

/** @deprecated Prefer processTimerExpirations — kept for tests that only need clock expiry without events. */
export function syncTimerStates(state: StateStore): StateStore {
  const now = Date.now();
  const timers = { ...state.world_state.timers };
  let changed = false;

  for (const [id, inst] of Object.entries(timers)) {
    if (inst.state !== "active") {
      continue;
    }
    const expires = Date.parse(inst.expires_at);
    if (!Number.isNaN(expires) && now >= expires) {
      timers[id] = { ...inst, state: "expired" };
      changed = true;
    }
  }

  if (!changed) {
    return state;
  }

  return {
    ...state,
    world_state: {
      ...state.world_state,
      timers,
    },
  };
}

export function getTimerInstance(
  state: StateStore,
  timerId: string,
): TimerInstance | undefined {
  return state.world_state.timers[timerId];
}

export function startTimerInstance(
  pkg: AdventurePackage,
  state: StateStore,
  timerId: string,
): StateStore {
  const def = pkg.timers.find((t) => t.id === timerId);
  if (!def) {
    throw new Error(`Unknown timer: ${timerId}`);
  }
  const expiresAt = computeTimerExpiresAt(def.duration_minutes);
  const timers = {
    ...state.world_state.timers,
    [timerId]: { state: "active" as const, expires_at: expiresAt },
  };
  return {
    ...state,
    world_state: { ...state.world_state, timers },
  };
}

export function stopTimerInstance(state: StateStore, timerId: string): StateStore {
  if (!state.world_state.timers[timerId]) {
    return state;
  }
  const timers = { ...state.world_state.timers };
  delete timers[timerId];
  return {
    ...state,
    world_state: { ...state.world_state, timers },
  };
}

export function expireTimerInstance(state: StateStore, timerId: string): StateStore {
  const inst = state.world_state.timers[timerId];
  if (!inst || inst.state !== "active") {
    return state;
  }
  const timers = {
    ...state.world_state.timers,
    [timerId]: { ...inst, state: "expired" as const },
  };
  return {
    ...state,
    world_state: { ...state.world_state, timers },
  };
}