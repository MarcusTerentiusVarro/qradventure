import type { AdventurePackage } from "@qr-adventure/engine";

export interface TimerUsage {
  lingerRooms: { roomId: string; title: string }[];
  eventActions: { eventId: string; actionType: string }[];
  conditions: { conditionId: string; type: string }[];
  /** Room description variants gated by timer-related conditions. */
  descriptionVariants: {
    roomId: string;
    roomTitle: string;
    conditionId: string;
    description: string;
  }[];
}

function timerParam(action: { parameters?: Record<string, unknown> }): string | undefined {
  const timer = action.parameters?.timer;
  return typeof timer === "string" ? timer : undefined;
}

export function collectTimerUsage(pkg: AdventurePackage, timerId: string): TimerUsage {
  const lingerRooms: TimerUsage["lingerRooms"] = [];
  for (const room of pkg.rooms) {
    if (room.random_encounter?.linger_timer === timerId) {
      lingerRooms.push({ roomId: room.id, title: room.title });
    }
  }

  const eventActions: TimerUsage["eventActions"] = [];
  for (const event of pkg.events) {
    for (const action of event.actions) {
      if (!["start_timer", "stop_timer", "expire_timer"].includes(action.type)) {
        continue;
      }
      if (timerParam(action) === timerId) {
        eventActions.push({ eventId: event.id, actionType: action.type });
      }
    }
  }

  const conditions: TimerUsage["conditions"] = [];
  const timerConditionIds = new Set<string>();
  for (const condition of pkg.conditions) {
    if (
      (condition.type === "timer_active" || condition.type === "timer_expired") &&
      condition.parameters?.timer === timerId
    ) {
      conditions.push({ conditionId: condition.id, type: condition.type });
      timerConditionIds.add(condition.id);
    }
  }

  const descriptionVariants: TimerUsage["descriptionVariants"] = [];
  for (const room of pkg.rooms) {
    for (const variant of room.description_variants ?? []) {
      if (timerConditionIds.has(variant.required_condition)) {
        descriptionVariants.push({
          roomId: room.id,
          roomTitle: room.title,
          conditionId: variant.required_condition,
          description: variant.description.trim(),
        });
      }
    }
  }

  return { lingerRooms, eventActions, conditions, descriptionVariants };
}