import type { QrResolution } from "./qr.js";
import type { AdventurePackage, StateStore } from "./types.js";

/** Set by the death event; cleared when the hospital room QR is scanned. */
export const NEEDS_HOSPITAL_FLAG = "needs_hospital";

export const NEEDS_HOSPITAL_MESSAGE =
  "You are in bad shape. Go to the hospital.";

/** Shown in the main room/description panel while recovery is required. */
export const HOSPITAL_RECOVERY_NARRATIVE = `You fell in combat. ${NEEDS_HOSPITAL_MESSAGE}`;

export function needsHospitalRecovery(state: StateStore): boolean {
  return state.world_state.flags[NEEDS_HOSPITAL_FLAG] === true;
}

export function hospitalRoomId(pkg: AdventurePackage): string | undefined {
  return pkg.adventure.hospital_room?.trim() || undefined;
}

export function hospitalRecoveryEventId(pkg: AdventurePackage): string {
  return pkg.adventure.hospital_recovery_event?.trim() || "hospital_recovery";
}

export function needsHospitalPlayerMessage(pkg: AdventurePackage): string {
  const custom = pkg.adventure.needs_hospital_message?.trim();
  if (custom) {
    return custom;
  }
  return NEEDS_HOSPITAL_MESSAGE;
}

export function hospitalRecoveryNarrative(pkg: AdventurePackage): string {
  const custom = pkg.adventure.death_recovery_message?.trim();
  if (custom) {
    return custom;
  }
  return HOSPITAL_RECOVERY_NARRATIVE;
}

export function isHospitalRoomTarget(pkg: AdventurePackage, target: QrResolution): boolean {
  const hospitalId = hospitalRoomId(pkg);
  return Boolean(hospitalId && target.type === "room" && target.id === hospitalId);
}

/** Death never moves the player; hospital is only entered via hospital QR. */
export function repairHospitalLocationState(
  pkg: AdventurePackage,
  state: StateStore,
): StateStore {
  if (!needsHospitalRecovery(state)) {
    return state;
  }
  const hospitalId = hospitalRoomId(pkg);
  if (hospitalId && state.player_state.current_room === hospitalId) {
    return {
      ...state,
      player_state: { ...state.player_state, current_room: null },
    };
  }
  return state;
}
