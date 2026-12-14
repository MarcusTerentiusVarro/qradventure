import { DESIGN_CANVAS_HEIGHT, DESIGN_CANVAS_WIDTH, getDesignLayoutNode } from "./design.js";
import { PLAYER_MAP_CONFIG } from "./player-map-config.js";
import type {
  AdventurePackage,
  DesignFloor,
  PlayerMapMarkerRole,
  PlayerMapView,
  StateStore,
} from "./types.js";

const DEFAULT_FLOOR_ID = "default";

function floorCanvasSize(floor: DesignFloor | undefined): { width: number; height: number } {
  const width =
    floor?.width != null && floor.width > 0 ? floor.width : DESIGN_CANVAS_WIDTH;
  const height =
    floor?.height != null && floor.height > 0 ? floor.height : DESIGN_CANVAS_HEIGHT;
  return { width, height };
}

function resolveFloorRecord(pkg: AdventurePackage, floorId: string): DesignFloor | undefined {
  return pkg.design?.floors?.find((f) => f.id === floorId);
}

function layoutFloorId(pkg: AdventurePackage, layoutFloor: string | undefined): string {
  const floors = pkg.design?.floors ?? [];
  if (layoutFloor && floors.some((f) => f.id === layoutFloor)) {
    return layoutFloor;
  }
  if (floors.length === 0) {
    return DEFAULT_FLOOR_ID;
  }
  return floors[0]!.id;
}

function markerRole(pkg: AdventurePackage, roomId: string): PlayerMapMarkerRole {
  const entry = pkg.adventure.entry_room === roomId;
  const hospital = pkg.adventure.hospital_room === roomId;
  if (entry && hospital) {
    return "entry_and_hospital";
  }
  if (entry) {
    return "entry";
  }
  if (hospital) {
    return "hospital";
  }
  return "location";
}

export function normalizeDiscoveredRooms(state: StateStore): string[] {
  const raw = state.world_state.discovered_rooms;
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id !== "string" || !id.trim() || seen.has(id)) {
      continue;
    }
    seen.add(id);
    out.push(id);
  }
  return out;
}

function objectIdsWithQr(pkg: AdventurePackage): Set<string> {
  const ids = new Set<string>();
  for (const mapping of pkg.qr_mappings) {
    if (mapping.target.type === "object") {
      ids.add(mapping.target.id);
    }
  }
  return ids;
}

export function normalizeScannedObjects(state: StateStore): string[] {
  const raw = state.world_state.scanned_objects;
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id !== "string" || !id.trim() || seen.has(id)) {
      continue;
    }
    seen.add(id);
    out.push(id);
  }
  return out;
}

export function recordObjectScan(state: StateStore, objectId: string): StateStore {
  const trimmed = objectId.trim();
  if (!trimmed) {
    return state;
  }
  const scanned = normalizeScannedObjects(state);
  if (scanned.includes(trimmed)) {
    return state;
  }
  return {
    ...state,
    world_state: {
      ...state.world_state,
      scanned_objects: [...scanned, trimmed],
    },
  };
}

/** True when the room still has at least one object QR the player has not scanned. */
export function roomHasPendingObjectQr(
  pkg: AdventurePackage,
  state: StateStore,
  roomId: string,
): boolean {
  const room = pkg.rooms.find((r) => r.id === roomId);
  if (!room?.objects?.length) {
    return false;
  }
  const withQr = objectIdsWithQr(pkg);
  const scanned = new Set(normalizeScannedObjects(state));
  for (const objectId of room.objects) {
    if (withQr.has(objectId) && !scanned.has(objectId)) {
      return true;
    }
  }
  return false;
}

export function recordMapDiscovery(state: StateStore, roomId: string): StateStore {
  const trimmed = roomId.trim();
  if (!trimmed) {
    return state;
  }
  const discovered = normalizeDiscoveredRooms(state);
  if (discovered.includes(trimmed)) {
    return state;
  }
  return {
    ...state,
    world_state: {
      ...state.world_state,
      discovered_rooms: [...discovered, trimmed],
    },
  };
}

export function playerMapAvailable(pkg: AdventurePackage): boolean {
  const floors = pkg.design?.floors;
  const nodes = pkg.design?.layout?.nodes;
  if (!floors?.length || !nodes) {
    return false;
  }
  return pkg.rooms.some((room) => Boolean(getDesignLayoutNode(pkg, `room:${room.id}`)));
}

function activeFloorId(pkg: AdventurePackage, state: StateStore): string {
  const floors = pkg.design?.floors ?? [];
  if (floors.length === 0) {
    return DEFAULT_FLOOR_ID;
  }
  const current = state.player_state.current_room;
  if (current) {
    const layout = getDesignLayoutNode(pkg, `room:${current}`);
    if (layout) {
      return layoutFloorId(pkg, layout.floor);
    }
  }
  return floors[0]!.id;
}

export function buildPlayerMapView(pkg: AdventurePackage, state: StateStore): PlayerMapView | null {
  if (!playerMapAvailable(pkg)) {
    return null;
  }
  const discovered = new Set(normalizeDiscoveredRooms(state));
  const currentRoom = state.player_state.current_room;
  const floorId = activeFloorId(pkg, state);
  const floor = resolveFloorRecord(pkg, floorId) ?? { id: floorId };
  const { width, height } = floorCanvasSize(floor);

  const markers = pkg.rooms.flatMap((room) => {
    const layout = getDesignLayoutNode(pkg, `room:${room.id}`);
    if (!layout) {
      return [];
    }
    const markerFloor = layoutFloorId(pkg, layout.floor);
    if (markerFloor !== floorId) {
      return [];
    }
    return [
      {
        room_id: room.id,
        title: room.title,
        x: layout.x * width,
        y: layout.y * height,
        role: markerRole(pkg, room.id),
        discovered: discovered.has(room.id),
        is_current: currentRoom === room.id,
        muted: !roomHasPendingObjectQr(pkg, state, room.id),
      },
    ];
  });

  return {
    reveal_radius_px: PLAYER_MAP_CONFIG.reveal_radius_px,
    fog_color: PLAYER_MAP_CONFIG.hidden_background,
    active_floor_id: floorId,
    floors: (pkg.design?.floors ?? []).map((f) => {
      const size = floorCanvasSize(f);
      return {
        id: f.id,
        title: f.title?.trim() || f.id,
        image: f.image?.trim() || "",
        width: size.width,
        height: size.height,
      };
    }),
    markers,
  };
}