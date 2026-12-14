import { isAccessible } from "./conditions.js";
import { interpolateTimerPlaceholders, resolveDescriptionVariants } from "./descriptions.js";
import { playerCopy } from "./locale.js";
import { getRoomMonsterBlockingAccess } from "./room-encounter.js";
import type {
  AdventurePackage,
  MonsterDefinition,
  ObjectDefinition,
  RoomDefinition,
  StateStore,
} from "./types.js";

export function roomsHostingObject(
  pkg: AdventurePackage,
  objectId: string,
): RoomDefinition[] {
  return pkg.rooms.filter((r) => (r.objects ?? []).includes(objectId));
}

/** Interaction gates on an object: its own hard gate plus inherited room gates. */
export function objectHasInteractionGate(
  pkg: AdventurePackage,
  object: ObjectDefinition,
): boolean {
  return objectInteractionGateConditions(pkg, object).length > 0;
}

export function objectInteractionGateConditions(
  pkg: AdventurePackage,
  object: ObjectDefinition,
): string[] {
  const ids: string[] = [];
  const own = object.required_condition?.trim();
  if (own) {
    ids.push(own);
  }
  for (const room of roomsHostingObject(pkg, object.id)) {
    const roomGate = room.required_condition?.trim();
    if (roomGate && !ids.includes(roomGate)) {
      ids.push(roomGate);
    }
  }
  return ids;
}

export function objectBlockedByRoomMonster(
  pkg: AdventurePackage,
  state: StateStore,
  object: ObjectDefinition,
): { room: RoomDefinition; monster: MonsterDefinition } | null {
  for (const room of roomsHostingObject(pkg, object.id)) {
    const monster = getRoomMonsterBlockingAccess(pkg, state, room);
    if (monster) {
      return { room, monster };
    }
  }
  return null;
}

export function resolveObjectMonsterBlockedMessage(
  pkg: AdventurePackage,
  room: RoomDefinition,
  monster: MonsterDefinition,
): string {
  const custom =
    room.object_monster_blocked_message?.trim() ??
    pkg.adventure.object_monster_blocked_message?.trim();
  const foe = monster.title;
  const roomTitle = room.title;
  if (custom) {
    return custom.replace(/\{foe\}/g, foe).replace(/\{room\}/g, roomTitle);
  }
  return playerCopy(
    pkg,
    `There is a monster in the room ({foe}). Deal with it before you use anything here.`,
    `Szörny van a helyiségben ({foe}). Előbb azt kell elintézni, mielőtt bármit megmozgatsz.`,
  )
    .replace(/\{foe\}/g, foe)
    .replace(/\{room\}/g, roomTitle);
}

export function objectInteractionGateOpen(
  pkg: AdventurePackage,
  state: StateStore,
  object: ObjectDefinition,
): boolean {
  if (objectBlockedByRoomMonster(pkg, state, object)) {
    return false;
  }
  return objectInteractionGateConditions(pkg, object).every((id) =>
    isAccessible(pkg, state, id),
  );
}

/** Player-facing text after scanning an object QR (gates + variants). */
export function resolveObjectScanDescription(
  pkg: AdventurePackage,
  state: StateStore,
  object: ObjectDefinition,
): string {
  const monsterBlock = objectBlockedByRoomMonster(pkg, state, object);
  if (monsterBlock) {
    return resolveObjectMonsterBlockedMessage(
      pkg,
      monsterBlock.room,
      monsterBlock.monster,
    );
  }
  const gates = objectInteractionGateConditions(pkg, object);
  const gateClosed = gates.some((id) => !isAccessible(pkg, state, id));
  if (gateClosed) {
    const blocked = object.required_condition_blocked_description?.trim();
    if (blocked) {
      return interpolateTimerPlaceholders(state, blocked);
    }
  }
  return resolveDescriptionVariants(
    pkg,
    state,
    object.description,
    object.description_variants,
  );
}