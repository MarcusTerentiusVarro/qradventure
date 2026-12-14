import { isAccessible } from "./conditions.js";
import { formatTimerTimeForPlayer } from "./timer-schedule.js";
import type { AdventurePackage, DescriptionVariant, StateStore } from "./types.js";

const TIMER_PLACEHOLDER = /\{(?:timer|time):([a-z][a-z0-9_]*)\}/gi;
/** In blocked-message templates tied to a timer_active condition, `{time}` uses that timer. */
const BARE_TIME = /\{time\}/gi;

function timerDisplayTime(state: StateStore, timerId: string): string | null {
  const inst = state.world_state.timers[timerId];
  if (inst?.state === "active") {
    return formatTimerTimeForPlayer(inst.expires_at);
  }
  return null;
}

/** Replace `{timer:gate_seal}` / `{time:gate_seal}` with the player-facing expiry clock time. */
export function interpolateTimerPlaceholders(
  state: StateStore,
  text: string,
  defaultTimerId?: string,
): string {
  let out = text.replace(TIMER_PLACEHOLDER, (_, timerId: string) => {
    return timerDisplayTime(state, timerId) ?? "—";
  });
  if (defaultTimerId) {
    const when = timerDisplayTime(state, defaultTimerId);
    out = out.replace(BARE_TIME, when ?? "—");
  }
  return out;
}

export function resolveDescriptionVariants(
  pkg: AdventurePackage,
  state: StateStore,
  baseDescription: string,
  variants?: DescriptionVariant[],
): string {
  let text = baseDescription;
  for (const variant of variants ?? []) {
    if (isAccessible(pkg, state, variant.required_condition)) {
      text = variant.description;
      break;
    }
  }
  return interpolateTimerPlaceholders(state, text);
}