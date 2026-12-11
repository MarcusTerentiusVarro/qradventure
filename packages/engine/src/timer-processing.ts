import type { AdventurePackage, StateStore, TimerInstance } from "./types.js";
import { executeEvent } from "./events.js";
import { expireTimerInstance } from "./timers.js";

function isTimerDue(inst: TimerInstance): boolean {
  if (inst.state !== "active") {
    return false;
  }
  const expires = Date.parse(inst.expires_at);
  return !Number.isNaN(expires) && Date.now() >= expires;
}

/**
 * Clock-based timer evaluation (§6.17): runs each timer's expiration_event once due,
 * then ensures the instance leaves the active state.
 */
export function processTimerExpirations(
  pkg: AdventurePackage,
  state: StateStore,
): StateStore {
  let next = state;
  const timerIds = Object.keys(next.world_state.timers).sort();

  for (const timerId of timerIds) {
    const inst = next.world_state.timers[timerId];
    if (!inst || !isTimerDue(inst)) {
      continue;
    }

    const def = pkg.timers.find((t) => t.id === timerId);
    if (def?.expiration_event) {
      next = executeEvent(pkg, next, def.expiration_event);
    }

    const after = next.world_state.timers[timerId];
    if (after?.state === "active" && isTimerDue(after)) {
      next = expireTimerInstance(next, timerId);
    }
  }

  return next;
}