import type { AdventurePackage } from "@qr-adventure/engine";

const DEFAULT_DEATH_EVENT = "player_death";
const DEFAULT_RECOVERY_EVENT = "hospital_recovery";
const INFIRMARY_REST_EVENT = "infirmary_rest";
const NEEDS_HOSPITAL_FLAG = "needs_hospital";

/** Create death + hospital recovery events and wire adventure meta when a room becomes the hospital. */
export function ensureHospitalSupport(
  pkg: AdventurePackage,
  hospitalRoomId: string,
): AdventurePackage {
  const recoveryId =
    pkg.adventure.hospital_recovery_event?.trim() || DEFAULT_RECOVERY_EVENT;
  let events = [...pkg.events];

  if (!events.some((e) => e.id === DEFAULT_DEATH_EVENT)) {
    events.push({
      id: DEFAULT_DEATH_EVENT,
      actions: [{ type: "set_flag", parameters: { flag: NEEDS_HOSPITAL_FLAG } }],
    });
  }

  if (!events.some((e) => e.id === recoveryId)) {
    events.push({
      id: recoveryId,
      actions: [
        { type: "restore_hp", parameters: {} },
        { type: "clear_flag", parameters: { flag: NEEDS_HOSPITAL_FLAG } },
      ],
    });
  }

  if (!events.some((e) => e.id === INFIRMARY_REST_EVENT)) {
    events.push({
      id: INFIRMARY_REST_EVENT,
      actions: [{ type: "restore_hp", parameters: {} }],
    });
  }

  const rooms = pkg.rooms.map((room) => {
    if (room.id !== hospitalRoomId) {
      return room;
    }
    const entryEvents = room.entry_events ?? [];
    if (entryEvents.includes(INFIRMARY_REST_EVENT)) {
      return room;
    }
    return { ...room, entry_events: [...entryEvents, INFIRMARY_REST_EVENT] };
  });

  return {
    ...pkg,
    events,
    rooms,
    adventure: {
      ...pkg.adventure,
      hospital_room: hospitalRoomId,
      death_recovery_event: pkg.adventure.death_recovery_event ?? DEFAULT_DEATH_EVENT,
      hospital_recovery_event: pkg.adventure.hospital_recovery_event ?? recoveryId,
    },
  };
}