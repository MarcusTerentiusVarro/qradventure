import type {
  AdventurePackage,
  DesignDocument,
  DesignLayout,
  DesignLayoutLink,
  DesignLayoutNode,
} from "./types.js";
import type { ValidationIssue, ValidationSeverity } from "./validation-types.js";

export type DesignValidationPush = (
  code: string,
  message: string,
  severity?: ValidationSeverity,
) => void;

const DEFAULT_FLOOR_ID = "default";
/** Min normalized distance before we warn that two map nodes overlap visually. */
const OVERLAP_NORM_DISTANCE = 0.055;

/** Reference canvas size for converting normalized layout to pixels (Studio). */
export const DESIGN_CANVAS_WIDTH = 1200;
export const DESIGN_CANVAS_HEIGHT = 800;

const DESIGN_NODE_KIND = /^(room|object|monster|item):(.+)$/i;

/** Map layout keys are `kind:entityId` where entityId matches package ids (spaces, unicode, etc.). */
export function isDesignNodeId(id: string): boolean {
  const trimmed = id.trim();
  const match = DESIGN_NODE_KIND.exec(trimmed);
  if (!match?.[2]?.trim()) {
    return false;
  }
  const entityId = match[2];
  return !entityId.includes(":");
}

export function parseDesignNodeId(id: string): { kind: string; entityId: string } | null {
  const trimmed = id.trim();
  const match = DESIGN_NODE_KIND.exec(trimmed);
  if (!match?.[2]?.trim()) {
    return null;
  }
  const entityId = match[2];
  if (entityId.includes(":")) {
    return null;
  }
  const kind = trimmed.slice(0, trimmed.indexOf(":")).toLowerCase();
  return { kind, entityId };
}

export function normalizeDesignDocument(raw: DesignDocument | undefined): DesignDocument | undefined {
  if (!raw) {
    return undefined;
  }
  const layout = normalizeDesignLayout(raw.layout);
  const floors = Array.isArray(raw.floors)
    ? raw.floors.filter((f) => typeof f?.id === "string" && f.id.trim())
    : undefined;
  if (!layout && (!floors || floors.length === 0)) {
    return undefined;
  }
  return {
    ...(layout ? { layout } : {}),
    ...(floors?.length ? { floors } : {}),
  };
}

function normalizeDesignLayout(raw: DesignLayout | undefined): DesignLayout | undefined {
  if (!raw) {
    return undefined;
  }
  const nodes: Record<string, DesignLayoutNode> = {};
  if (raw.nodes && typeof raw.nodes === "object") {
    for (const [key, value] of Object.entries(raw.nodes)) {
      if (!isDesignNodeId(key) || !value || typeof value !== "object") {
        continue;
      }
      const x = Number((value as DesignLayoutNode).x);
      const y = Number((value as DesignLayoutNode).y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        continue;
      }
      const node: DesignLayoutNode = { x, y };
      const floor = (value as DesignLayoutNode).floor;
      if (typeof floor === "string" && floor.trim()) {
        node.floor = floor.trim();
      }
      const geo = (value as DesignLayoutNode).geo;
      if (
        geo &&
        typeof geo === "object" &&
        Number.isFinite(Number(geo.lat)) &&
        Number.isFinite(Number(geo.lng))
      ) {
        node.geo = { lat: Number(geo.lat), lng: Number(geo.lng) };
      }
      const note = (value as DesignLayoutNode).note;
      if (typeof note === "string" && note.trim()) {
        node.note = note.trim();
      }
      nodes[key] = node;
    }
  }

  const links: DesignLayoutLink[] = [];
  if (Array.isArray(raw.links)) {
    for (const link of raw.links) {
      if (!link || typeof link !== "object") {
        continue;
      }
      const from = typeof link.from === "string" ? link.from.trim() : "";
      const to = typeof link.to === "string" ? link.to.trim() : "";
      const kind = link.kind === "passage" ? "passage" : "passage";
      if (!from || !to) {
        continue;
      }
      links.push({
        ...(typeof link.id === "string" && link.id.trim() ? { id: link.id.trim() } : {}),
        from,
        to,
        kind,
        ...(typeof link.label === "string" && link.label.trim() ? { label: link.label.trim() } : {}),
        ...(typeof link.note === "string" && link.note.trim() ? { note: link.note.trim() } : {}),
      });
    }
  }

  if (Object.keys(nodes).length === 0 && links.length === 0) {
    return undefined;
  }

  return {
    version: typeof raw.version === "number" && raw.version > 0 ? raw.version : 1,
    ...(Object.keys(nodes).length > 0 ? { nodes } : {}),
    ...(links.length > 0 ? { links } : {}),
  };
}

export function getDesignLayoutNode(
  pkg: AdventurePackage,
  nodeId: string,
): DesignLayoutNode | null {
  const entry = pkg.design?.layout?.nodes?.[nodeId.trim()];
  return entry ?? null;
}

/** Pixel coordinates for Studio / canvas when a saved layout exists. */
export function getDesignCanvasPosition(
  pkg: AdventurePackage,
  nodeId: string,
): { x: number; y: number; floor?: string } | null {
  const layout = getDesignLayoutNode(pkg, nodeId);
  if (!layout) {
    return null;
  }
  return {
    x: layout.x * DESIGN_CANVAS_WIDTH,
    y: layout.y * DESIGN_CANVAS_HEIGHT,
    floor: layout.floor,
  };
}

export function packageHasDesignLayout(pkg: AdventurePackage): boolean {
  const nodes = pkg.design?.layout?.nodes;
  return Boolean(nodes && Object.keys(nodes).length > 0);
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

export type CanvasCenterNormalizeOptions = {
  /** When false, keep negative / >1 coords (world map panning and NW placements). Default true. */
  clamp?: boolean;
};

/** Studio graph node center (px) → normalized layout coordinates. */
export function canvasCenterToNormalized(
  x: number,
  y: number,
  options?: CanvasCenterNormalizeOptions,
): { x: number; y: number } {
  const nx = x / DESIGN_CANVAS_WIDTH;
  const ny = y / DESIGN_CANVAS_HEIGHT;
  if (options?.clamp === false) {
    return {
      x: Number.isFinite(nx) ? nx : 0,
      y: Number.isFinite(ny) ? ny : 0,
    };
  }
  return {
    x: clampUnit(nx),
    y: clampUnit(ny),
  };
}

function entityExistsForDesignNode(pkg: AdventurePackage, nodeId: string): boolean {
  const parsed = parseDesignNodeId(nodeId);
  if (!parsed) {
    return false;
  }
  const { kind, entityId } = parsed;
  switch (kind) {
    case "room":
      return pkg.rooms.some((r) => r.id === entityId);
    case "object":
      return pkg.objects.some((o) => o.id === entityId);
    case "monster":
      return pkg.monsters.some((m) => m.id === entityId);
    case "item":
      return pkg.items.some((i) => i.id === entityId);
    default:
      return false;
  }
}

function collectExpectedDesignNodeIds(pkg: AdventurePackage): Set<string> {
  const ids = new Set<string>();
  for (const room of pkg.rooms) {
    ids.add(`room:${room.id}`);
    for (const objectId of room.objects ?? []) {
      ids.add(`object:${objectId}`);
    }
    if (room.blocking_encounter) {
      ids.add(`monster:${room.blocking_encounter}`);
    }
    const randomMonster = room.random_encounter?.monster;
    if (randomMonster) {
      ids.add(`monster:${randomMonster}`);
    }
  }
  return ids;
}

function layoutNodeFloor(
  node: DesignLayoutNode,
  floorIds: Set<string>,
): string {
  if (node.floor && floorIds.has(node.floor)) {
    return node.floor;
  }
  if (floorIds.size > 0) {
    return floorIds.has(DEFAULT_FLOOR_ID) ? DEFAULT_FLOOR_ID : [...floorIds][0]!;
  }
  return DEFAULT_FLOOR_ID;
}

function validateDesignMapWarnings(pkg: AdventurePackage, push: DesignValidationPush): void {
  if (!pkg.design) {
    return;
  }

  const objectInAnyRoom = new Set<string>();
  for (const room of pkg.rooms) {
    for (const oid of room.objects ?? []) {
      objectInAnyRoom.add(oid);
    }
  }
  for (const object of pkg.objects) {
    if (!objectInAnyRoom.has(object.id)) {
      push(
        "DESIGN_WARNING",
        `Object "${object.id}" is not listed in any location (room.objects) — it will show as unplaced on the world map.`,
        "warning",
      );
    }
  }

  const layoutNodes = pkg.design.layout?.nodes;
  if (!layoutNodes || Object.keys(layoutNodes).length === 0) {
    return;
  }

  const layoutKeys = new Set(Object.keys(layoutNodes));
  for (const nodeId of collectExpectedDesignNodeIds(pkg)) {
    if (!layoutKeys.has(nodeId)) {
      push(
        "DESIGN_WARNING",
        `No design.layout.nodes entry for "${nodeId}" — the world map will auto-place it until you drag or add coords.`,
        "warning",
      );
    }
  }

  const floorIds = new Set((pkg.design.floors ?? []).map((f) => f.id));
  const entries = Object.entries(layoutNodes);
  for (let i = 0; i < entries.length; i++) {
    const [ida, a] = entries[i]!;
    for (let j = i + 1; j < entries.length; j++) {
      const [idb, b] = entries[j]!;
      if (layoutNodeFloor(a, floorIds) !== layoutNodeFloor(b, floorIds)) {
        continue;
      }
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      if (dx * dx + dy * dy < OVERLAP_NORM_DISTANCE * OVERLAP_NORM_DISTANCE) {
        push(
          "DESIGN_WARNING",
          `design.layout.nodes "${ida}" and "${idb}" are very close on the same floor — labels may overlap on the world map.`,
          "warning",
        );
      }
    }
  }
}

export function validateDesignDocument(pkg: AdventurePackage, push: DesignValidationPush): void {
  const design = pkg.design;
  if (!design) {
    return;
  }

  const floorIds = new Set((design.floors ?? []).map((f) => f.id));
  for (const floor of design.floors ?? []) {
    if (!floor.id?.trim()) {
      push("INVALID_DESIGN", "design.floors entries need a non-empty id.");
    }
    if (floor.width != null && (typeof floor.width !== "number" || floor.width <= 0)) {
      push("INVALID_DESIGN", `design.floors "${floor.id}": width must be > 0.`);
    }
    if (floor.height != null && (typeof floor.height !== "number" || floor.height <= 0)) {
      push("INVALID_DESIGN", `design.floors "${floor.id}": height must be > 0.`);
    }
    if (!floor.image?.trim()) {
      push("INVALID_DESIGN", `design.floors "${floor.id}": image path is required.`);
    }
  }

  const layout = design.layout;
  if (!layout) {
    return;
  }

  for (const [nodeId, node] of Object.entries(layout.nodes ?? {})) {
    if (!isDesignNodeId(nodeId)) {
      push(
        "INVALID_DESIGN",
        `design.layout.nodes key "${nodeId}" must be kind:entityId (e.g. room:hall or object:my item).`,
      );
      continue;
    }
    if (node.x < 0 || node.x > 1 || node.y < 0 || node.y > 1) {
      push(
        "DESIGN_WARNING",
        `design.layout.nodes "${nodeId}": x/y are outside the 0–1 reference box (map may extend beyond the default canvas).`,
        "warning",
      );
    }
    if (node.floor && !floorIds.has(node.floor)) {
      push(
        "INVALID_DESIGN",
        `design.layout.nodes "${nodeId}": unknown floor "${node.floor}".`,
      );
    }
    if (!entityExistsForDesignNode(pkg, nodeId)) {
      push(
        "INVALID_DESIGN",
        `design.layout.nodes "${nodeId}" has no matching entity in the package.`,
      );
    }
    if (node.geo) {
      const { lat, lng } = node.geo;
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        push("INVALID_DESIGN", `design.layout.nodes "${nodeId}": geo lat/lng out of range.`);
      }
    }
  }

  for (const [index, link] of (layout.links ?? []).entries()) {
    const label = link.id ?? `links[${index}]`;
    if (!isDesignNodeId(link.from) || !link.from.startsWith("room:")) {
      push("INVALID_DESIGN", `design ${label}: passage from must be room:<id>.`);
    }
    if (!isDesignNodeId(link.to) || !link.to.startsWith("room:")) {
      push("INVALID_DESIGN", `design ${label}: passage to must be room:<id>.`);
    }
    if (!entityExistsForDesignNode(pkg, link.from)) {
      push("INVALID_DESIGN", `design ${label}: unknown room in "from".`);
    }
    if (!entityExistsForDesignNode(pkg, link.to)) {
      push("INVALID_DESIGN", `design ${label}: unknown room in "to".`);
    }
    if (link.kind !== "passage") {
      push("INVALID_DESIGN", `design ${label}: only kind "passage" is supported.`);
    }
  }

  validateDesignMapWarnings(pkg, push);
}

/** @internal for tests */
export function designValidationIssues(pkg: AdventurePackage): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  validateDesignDocument(pkg, (code, message, severity) =>
    issues.push({ code, message, ...(severity ? { severity } : {}) }),
  );
  return issues;
}