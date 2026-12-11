import {
  type AdventurePackage,
  type MonsterDefinition,
  type RoomDefinition,
  type RoomRandomEncounter,
} from "@qr-adventure/engine";
import {
  type LiveMapPositions,
  patchDesignNode,
  removeDesignNode,
  freezeLiveMapLayout,
  snapshotMissingLayoutNodes,
} from "./designPatch";

export type { LiveMapPositions };

type MapPlacementOptions = {
  livePositions?: LiveMapPositions;
};

function prepareMapPlacement(pkg: AdventurePackage, options?: MapPlacementOptions): AdventurePackage {
  if (options?.livePositions && Object.keys(options.livePositions).length > 0) {
    return freezeLiveMapLayout(pkg, options.livePositions);
  }
  return snapshotMissingLayoutNodes(pkg);
}
import { mapFlowCenterToNormalized } from "./mapLayoutCoords";
import { parseMapNodeId } from "./mapNavigate";
import { uniqueEntityId } from "./slugId";

export type MonsterPlacementMode = "definition" | "blocking" | "random";

export interface FlowPoint {
  x: number;
  y: number;
}

function placeAt(
  pkg: AdventurePackage,
  nodeId: string,
  center: FlowPoint,
  floorId?: string,
): AdventurePackage {
  return patchDesignNode(
    pkg,
    nodeId,
    mapFlowCenterToNormalized(center),
    floorId ? { floor: floorId } : undefined,
  );
}

function ensureStubTimer(pkg: AdventurePackage, timerId: string): AdventurePackage {
  if (pkg.timers.some((t) => t.id === timerId)) {
    return pkg;
  }
  const expirationEventId = `${timerId}_expired`;
  let next: AdventurePackage = {
    ...pkg,
    timers: [
      ...pkg.timers,
      { id: timerId, duration_minutes: 2, expiration_event: expirationEventId },
    ],
  };
  if (!next.events.some((e) => e.id === expirationEventId)) {
    next = {
      ...next,
      events: [
        ...next.events,
        { id: expirationEventId, actions: [{ type: "set_flag", parameters: { flag: `${timerId}_done` } }] },
      ],
    };
  }
  return next;
}

export function addRoomOnMap(
  pkg: AdventurePackage,
  center: FlowPoint,
  title = "New location",
  floorId?: string,
  placement?: MapPlacementOptions,
): { pkg: AdventurePackage; roomId: string; nodeId: string } {
  const id = uniqueEntityId(pkg, title);
  const room: RoomDefinition = { id, title, description: "" };
  let next: AdventurePackage = prepareMapPlacement(pkg, placement);
  next = { ...next, rooms: [...next.rooms, room] };
  const nodeId = `room:${id}`;
  next = placeAt(next, nodeId, center, floorId);
  return { pkg: next, roomId: id, nodeId };
}

export function addObjectOnMap(
  pkg: AdventurePackage,
  roomId: string,
  center: FlowPoint,
  title = "New object",
  floorId?: string,
  placement?: MapPlacementOptions,
): { pkg: AdventurePackage; objectId: string; nodeId: string } | null {
  const room = pkg.rooms.find((r) => r.id === roomId);
  if (!room) {
    return null;
  }
  const id = uniqueEntityId(pkg, title);
  const obj = { id, title, description: "" };
  let next: AdventurePackage = prepareMapPlacement(pkg, placement);
  next = {
    ...next,
    objects: [...next.objects, obj],
    rooms: next.rooms.map((r) =>
      r.id === roomId ? { ...r, objects: [...(r.objects ?? []), id] } : r,
    ),
  };
  const nodeId = `object:${id}`;
  next = placeAt(next, nodeId, center, floorId);
  return { pkg: next, objectId: id, nodeId };
}

export function addMonsterOnMap(
  pkg: AdventurePackage,
  center: FlowPoint,
  mode: MonsterPlacementMode,
  roomId?: string,
  title = "New monster",
  floorId?: string,
  placement?: MapPlacementOptions,
): { pkg: AdventurePackage; monsterId: string; nodeId: string } | null {
  const id = uniqueEntityId(pkg, title);
  const monster: MonsterDefinition = {
    id,
    title,
    hp: 5,
    damage: 2,
    presence_description: "A foe blocks the way.",
  };
  let next: AdventurePackage = prepareMapPlacement(pkg, placement);
  next = { ...next, monsters: [...next.monsters, monster] };

  if (mode === "blocking" && roomId) {
    next = {
      ...next,
      rooms: next.rooms.map((r) =>
        r.id === roomId ? { ...r, blocking_encounter: id } : r,
      ),
    };
  }

  if (mode === "random" && roomId) {
    const timerId = uniqueEntityId(next, `${id}_linger`);
    next = ensureStubTimer(next, timerId);
    const encounter: RoomRandomEncounter = {
      monster: id,
      chance_per_mille: 300,
      linger_timer: timerId,
      active_flag: `${id}_here`,
      gone_flag: `${id}_gone`,
      defeated_flag: `${id}_defeated`,
    };
    next = {
      ...next,
      rooms: next.rooms.map((r) =>
        r.id === roomId ? { ...r, random_encounter: encounter } : r,
      ),
    };
  }

  const nodeId = `monster:${id}`;
  next = placeAt(next, nodeId, center, floorId);
  return { pkg: next, monsterId: id, nodeId };
}

export function addItemOnMap(
  pkg: AdventurePackage,
  objectId: string,
  center: FlowPoint,
  title = "New item",
  floorId?: string,
  placement?: MapPlacementOptions,
): { pkg: AdventurePackage; itemId: string; nodeId: string } | null {
  const object = pkg.objects.find((o) => o.id === objectId);
  if (!object) {
    return null;
  }
  const id = uniqueEntityId(pkg, title);
  const item = { id, title, description: "" };
  let next: AdventurePackage = prepareMapPlacement(pkg, placement);
  next = { ...next, items: [...next.items, item] };

  const eventId = uniqueEntityId(next, `take_${id}`);
  next = {
    ...next,
    events: [
      ...next.events,
      { id: eventId, actions: [{ type: "add_item", parameters: { item: id } }] },
    ],
    objects: next.objects.map((o) =>
      o.id === objectId
        ? { ...o, interaction_events: [...(o.interaction_events ?? []), eventId] }
        : o,
    ),
  };

  const nodeId = `item:${id}`;
  next = placeAt(next, nodeId, center, floorId);
  return { pkg: next, itemId: id, nodeId };
}

export function removeEntityFromMapLayout(pkg: AdventurePackage, nodeId: string): AdventurePackage {
  return removeDesignNode(pkg, nodeId);
}

/** Freeze map positions (live canvas or auto-layout snapshot) before removing an entity. */
export function deleteMapEntityPreservingLayout(
  pkg: AdventurePackage,
  nodeId: string,
  livePositions?: LiveMapPositions,
): AdventurePackage | null {
  let base = pkg;
  if (livePositions && Object.keys(livePositions).length > 0) {
    base = freezeLiveMapLayout(pkg, livePositions);
  } else {
    base = snapshotMissingLayoutNodes(pkg);
  }
  return deleteMapEntity(base, nodeId);
}

export function deleteMapEntity(pkg: AdventurePackage, nodeId: string): AdventurePackage | null {
  const parsed = parseMapNodeId(nodeId);
  if (!parsed) {
    return null;
  }
  const { kind, entityId } = parsed;

  if (kind === "room") {
    if (pkg.rooms.length <= 1) {
      return null;
    }
    let next = removeDesignNode(pkg, nodeId);
    next = {
      ...next,
      rooms: next.rooms.filter((r) => r.id !== entityId),
      qr_mappings: next.qr_mappings.filter(
        (m) => !(m.target.type === "room" && m.target.id === entityId),
      ),
    };
    if (next.adventure.entry_room === entityId) {
      next = {
        ...next,
        adventure: { ...next.adventure, entry_room: next.rooms[0]?.id },
      };
    }
    if (next.adventure.hospital_room === entityId) {
      const { hospital_room: _h, ...adventureRest } = next.adventure;
      next = { ...next, adventure: adventureRest };
    }
    return next;
  }

  if (kind === "object") {
    const eventIds = new Set(pkg.objects.find((o) => o.id === entityId)?.interaction_events ?? []);
    let next: AdventurePackage = removeDesignNode(pkg, nodeId);
    next = {
      ...next,
      objects: next.objects.filter((o) => o.id !== entityId),
      rooms: next.rooms.map((r) => ({
        ...r,
        objects: (r.objects ?? []).filter((oid) => oid !== entityId),
      })),
      qr_mappings: next.qr_mappings.filter(
        (m) => !(m.target.type === "object" && m.target.id === entityId),
      ),
      events: next.events.filter((e) => !eventIds.has(e.id)),
    };
    return next;
  }

  if (kind === "monster") {
    let next = removeDesignNode(pkg, nodeId);
    next = {
      ...next,
      monsters: next.monsters.filter((m) => m.id !== entityId),
      rooms: next.rooms.map((r) => {
        let room = r;
        if (room.blocking_encounter === entityId) {
          const { blocking_encounter: _b, ...rest } = room;
          room = rest;
        }
        if (room.random_encounter?.monster === entityId) {
          const { random_encounter: _r, ...rest } = room;
          room = rest;
        }
        return room;
      }),
      qr_mappings: next.qr_mappings.filter(
        (m) => !(m.target.type === "monster" && m.target.id === entityId),
      ),
    };
    return next;
  }

  if (kind === "item") {
    let next = removeDesignNode(pkg, nodeId);
    const grantEvents = next.events.filter((e) =>
      e.actions.some(
        (a) => a.type === "add_item" && (a.parameters as { item?: string })?.item === entityId,
      ),
    );
    const grantEventIds = new Set(grantEvents.map((e) => e.id));
    next = {
      ...next,
      items: next.items.filter((i) => i.id !== entityId),
      events: next.events.filter((e) => !grantEventIds.has(e.id)),
      objects: next.objects.map((o) => ({
        ...o,
        interaction_events: (o.interaction_events ?? []).filter((eid) => !grantEventIds.has(eid)),
      })),
    };
    return next;
  }

  return null;
}