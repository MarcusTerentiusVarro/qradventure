import type { AdventurePackage } from "@qr-adventure/engine";

function replaceInEventList(list: string[] | undefined, oldId: string, newId: string): string[] | undefined {
  if (!list?.length) {
    return list;
  }
  return list.map((id) => (id === oldId ? newId : id));
}

/** Keep object/room/timer/etc. event pointers in sync when an event id is renamed in Events. */
export function renameEventIdInPackage(
  pkg: AdventurePackage,
  oldId: string,
  newId: string,
): AdventurePackage {
  const oldKey = oldId.trim();
  const newKey = newId.trim();
  if (!oldKey || !newKey || oldKey === newKey) {
    return pkg;
  }

  return {
    ...pkg,
    adventure: {
      ...pkg.adventure,
      ...(pkg.adventure.death_recovery_event === oldKey
        ? { death_recovery_event: newKey }
        : {}),
      ...(pkg.adventure.hospital_recovery_event === oldKey
        ? { hospital_recovery_event: newKey }
        : {}),
    },
    rooms: pkg.rooms.map((r) => ({
      ...r,
      entry_events: replaceInEventList(r.entry_events, oldKey, newKey),
    })),
    objects: pkg.objects.map((o) => ({
      ...o,
      interaction_events: replaceInEventList(o.interaction_events, oldKey, newKey),
    })),
    monsters: pkg.monsters.map((m) => ({
      ...m,
      victory_events: replaceInEventList(m.victory_events, oldKey, newKey),
    })),
    puzzles: pkg.puzzles.map((p) => ({
      ...p,
      success_events: replaceInEventList(p.success_events, oldKey, newKey),
    })),
    timers: pkg.timers.map((t) => ({
      ...t,
      expiration_event:
        t.expiration_event === oldKey ? newKey : t.expiration_event,
    })),
  };
}