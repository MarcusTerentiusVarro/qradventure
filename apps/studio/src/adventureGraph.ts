import {
  DESIGN_CANVAS_HEIGHT,
  DESIGN_CANVAS_WIDTH,
  getDesignCanvasPosition,
  type AdventurePackage,
} from "@qr-adventure/engine";
import { NODE_HALF_W, NODE_PAD, nodeBounds, nodesOverlap } from "./graphGeometry";

export type GraphNodeKind = "room" | "object" | "item" | "monster";

export interface GraphNode {
  id: string;
  kind: GraphNodeKind;
  label: string;
  x: number;
  y: number;
}

export type GraphEdgeKind = "contains" | "grants" | "blocks" | "random" | "passage";

export interface GraphEdge {
  from: string;
  to: string;
  kind: GraphEdgeKind;
  /** Stable id for design.layout.links (passage only). */
  passageLinkId?: string;
  /** Passage edge label from design.layout.links */
  label?: string;
  /** Author note (tooltip) for passage edges */
  note?: string;
}

export interface AdventureGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  width: number;
  height: number;
}

function nodeId(kind: GraphNodeKind, entityId: string): string {
  return `${kind}:${entityId}`;
}

const NODE_HALF_H = 22;
const KIND_LABEL_ABOVE = 14;

function nodeLayoutRank(kind: GraphNodeKind): number {
  if (kind === "room") {
    return 0;
  }
  if (kind === "monster") {
    return 1;
  }
  if (kind === "object") {
    return 2;
  }
  return 3;
}

function ensureMonsterNode(
  nodes: GraphNode[],
  pkg: AdventurePackage,
  monsterId: string,
  x: number,
  y: number,
): string {
  const id = nodeId("monster", monsterId);
  if (!nodes.some((n) => n.id === id)) {
    const monster = pkg.monsters.find((m) => m.id === monsterId);
    nodes.push({
      id,
      kind: "monster",
      label: monster?.title ?? monsterId,
      x,
      y,
    });
  }
  return id;
}

/** Push nodes apart so labels and boxes do not stack on top of each other. */
function resolveNodeOverlaps(nodes: GraphNode[], pinnedIds?: Set<string>): void {
  const maxPasses = nodes.length * 6;
  for (let pass = 0; pass < maxPasses; pass++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        if (pinnedIds?.has(a.id) || pinnedIds?.has(b.id)) {
          continue;
        }
        if (!nodesOverlap(a, b)) {
          continue;
        }

        const objectNode = a.kind === "object" ? a : b.kind === "object" ? b : null;
        const itemNode = a.kind === "item" ? a : b.kind === "item" ? b : null;
        if (objectNode && itemNode) {
          const minItemCenterX = objectNode.x + NODE_HALF_W + NODE_PAD + NODE_HALF_W;
          if (itemNode.x < minItemCenterX) {
            itemNode.x = minItemCenterX;
            moved = true;
          }
          continue;
        }

        const aRank = nodeLayoutRank(a.kind);
        const bRank = nodeLayoutRank(b.kind);
        const mobile = aRank >= bRank ? a : b;
        const anchor = mobile === a ? b : a;
        if (mobile.kind === "room") {
          continue;
        }
        const anchorBounds = nodeBounds(anchor);
        const nextY =
          anchorBounds.bottom + NODE_PAD + NODE_HALF_H + KIND_LABEL_ABOVE;
        if (mobile.y < nextY) {
          mobile.y = nextY;
          moved = true;
        }
      }
    }
    if (!moved) {
      break;
    }
  }
}

function itemsGrantedByObject(pkg: AdventurePackage, objectId: string): string[] {
  const object = pkg.objects.find((o) => o.id === objectId);
  if (!object?.interaction_events?.length) {
    return [];
  }
  const itemIds = new Set<string>();
  for (const eventId of object.interaction_events) {
    const event = pkg.events.find((e) => e.id === eventId);
    if (!event) {
      continue;
    }
    for (const action of event.actions) {
      if (action.type === "add_item") {
        const item = action.parameters?.item;
        if (typeof item === "string" && item) {
          itemIds.add(item);
        }
      }
    }
  }
  return [...itemIds];
}

export type BuildAdventureGraphOptions = {
  /** When false, skip overlap packing (keeps map positions stable during Studio edits). */
  resolveOverlaps?: boolean;
};

function hasManualDesignLayout(pkg: AdventurePackage): boolean {
  return Object.keys(pkg.design?.layout?.nodes ?? {}).length > 0;
}

/** Shift auto-layout so entry_room sits on the design canvas / floor-plan center. */
function centerAutoLayoutOnEntryRoom(nodes: GraphNode[], pkg: AdventurePackage): void {
  const entryRoomId = pkg.adventure.entry_room ?? pkg.rooms[0]?.id;
  if (!entryRoomId) {
    return;
  }
  const entry = nodes.find((n) => n.id === nodeId("room", entryRoomId));
  if (!entry) {
    return;
  }
  const dx = DESIGN_CANVAS_WIDTH / 2 - entry.x;
  const dy = DESIGN_CANVAS_HEIGHT / 2 - entry.y;
  for (const node of nodes) {
    node.x += dx;
    node.y += dy;
  }
}

export function buildAdventureGraph(
  pkg: AdventurePackage,
  options?: BuildAdventureGraphOptions,
): AdventureGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  /** Wide enough that item nodes sit inside their room column, not over the next room. */
  const roomColumnGap = 360;
  const roomY = 36;
  const objectGap = 80;
  const monsterGap = 68;
  const itemOffsetX = 200;
  const itemStackGap = 64;
  const monsterAfterRoomY = 88;

  const roomToObjects = new Map<string, string[]>();
  for (const room of pkg.rooms) {
    roomToObjects.set(room.id, [...(room.objects ?? [])]);
  }

  const placedObjects = new Set<string>();
  let roomIndex = 0;

  for (const room of pkg.rooms) {
    const roomX = 80 + roomIndex * roomColumnGap;
    nodes.push({
      id: nodeId("room", room.id),
      kind: "room",
      label: room.title,
      x: roomX,
      y: roomY,
    });

    const monsterLinks: { id: string; kind: "blocks" | "random" }[] = [];
    if (room.blocking_encounter && pkg.monsters.some((m) => m.id === room.blocking_encounter)) {
      monsterLinks.push({ id: room.blocking_encounter, kind: "blocks" });
    }
    const randomMonsterId = room.random_encounter?.monster;
    if (randomMonsterId && pkg.monsters.some((m) => m.id === randomMonsterId)) {
      monsterLinks.push({ id: randomMonsterId, kind: "random" });
    }

    let monsterRowY = monsterAfterRoomY;
    for (const link of monsterLinks) {
      const monsterNodeId = ensureMonsterNode(nodes, pkg, link.id, roomX, monsterRowY);
      edges.push({
        from: nodeId("room", room.id),
        to: monsterNodeId,
        kind: link.kind,
      });
      monsterRowY += monsterGap;
    }

    const objectStartY = monsterLinks.length > 0 ? monsterRowY + 16 : 120;

    const objectIds = room.objects ?? [];
    let objRow = 0;
    for (const objectId of objectIds) {
      placedObjects.add(objectId);
      const object = pkg.objects.find((o) => o.id === objectId);
      const label = object?.title ?? objectId;
      const ox = roomX;
      const oy = objectStartY + objRow * objectGap;
      nodes.push({
        id: nodeId("object", objectId),
        kind: "object",
        label,
        x: ox,
        y: oy,
      });
      edges.push({
        from: nodeId("room", room.id),
        to: nodeId("object", objectId),
        kind: "contains",
      });

      const granted = itemsGrantedByObject(pkg, objectId);
      let itemRow = 0;
      for (const itemId of granted) {
        if (!pkg.items.some((i) => i.id === itemId)) {
          continue;
        }
        if (!nodes.some((n) => n.id === nodeId("item", itemId))) {
          const item = pkg.items.find((i) => i.id === itemId);
          nodes.push({
            id: nodeId("item", itemId),
            kind: "item",
            label: item?.title ?? itemId,
            x: ox + itemOffsetX,
            y: oy + itemRow * itemStackGap,
          });
        }
        edges.push({
          from: nodeId("object", objectId),
          to: nodeId("item", itemId),
          kind: "grants",
        });
        itemRow += 1;
      }

      objRow += 1;
    }
    roomIndex += 1;
  }

  const orphanObjects = pkg.objects.filter((o) => !placedObjects.has(o.id));
  let orphanCol = 0;
  for (const object of orphanObjects) {
    const ox = 80 + roomIndex * roomColumnGap + orphanCol * 60;
    const oy = 120;
    nodes.push({
      id: nodeId("object", object.id),
      kind: "object",
      label: `${object.title} (unplaced)`,
      x: ox,
      y: oy,
    });
    orphanCol += 1;
    for (const itemId of itemsGrantedByObject(pkg, object.id)) {
      if (!nodes.some((n) => n.id === nodeId("item", itemId))) {
        const item = pkg.items.find((i) => i.id === itemId);
        nodes.push({
          id: nodeId("item", itemId),
          kind: "item",
          label: item?.title ?? itemId,
          x: ox + itemOffsetX,
          y: oy,
        });
      }
      edges.push({
        from: nodeId("object", object.id),
        to: nodeId("item", itemId),
        kind: "grants",
      });
    }
    roomIndex += 1;
  }

  const linkedItems = new Set(
    edges.filter((e) => e.kind === "grants").map((e) => e.to),
  );
  const orphanItems = pkg.items.filter((i) => !linkedItems.has(nodeId("item", i.id)));
  let orphanItemY = 320;
  for (const item of orphanItems) {
    nodes.push({
      id: nodeId("item", item.id),
      kind: "item",
      label: `${item.title} (no grant link)`,
      x: 80,
      y: orphanItemY,
    });
    orphanItemY += itemStackGap;
  }

  const linkedMonsters = new Set(
    edges
      .filter((e) => e.kind === "blocks" || e.kind === "random")
      .map((e) => e.to),
  );
  const orphanMonsters = pkg.monsters.filter(
    (m) => !linkedMonsters.has(nodeId("monster", m.id)),
  );
  let orphanMonsterY = 320;
  for (const monster of orphanMonsters) {
    nodes.push({
      id: nodeId("monster", monster.id),
      kind: "monster",
      label: `${monster.title} (unlinked)`,
      x: 80,
      y: orphanMonsterY,
    });
    orphanMonsterY += monsterGap;
  }

  const manualLayout = hasManualDesignLayout(pkg);
  if (!manualLayout) {
    centerAutoLayoutOnEntryRoom(nodes, pkg);
  }

  const pinnedLayoutIds = new Set(Object.keys(pkg.design?.layout?.nodes ?? {}));

  for (const node of nodes) {
    const saved = getDesignCanvasPosition(pkg, node.id);
    if (saved) {
      node.x = saved.x;
      node.y = saved.y;
    }
  }

  const shouldResolveOverlaps = options?.resolveOverlaps ?? !manualLayout;
  if (shouldResolveOverlaps) {
    resolveNodeOverlaps(nodes, pinnedLayoutIds);
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  for (const [linkIndex, link] of (pkg.design?.layout?.links ?? []).entries()) {
    if (link.kind !== "passage") {
      continue;
    }
    if (!nodeIds.has(link.from) || !nodeIds.has(link.to)) {
      continue;
    }
    const passageLinkId =
      link.id?.trim() ||
      `passage_${linkIndex}_${link.from}_${link.to}`.replace(/:/g, "_");
    edges.push({
      from: link.from,
      to: link.to,
      kind: "passage",
      passageLinkId,
      ...(link.label?.trim() ? { label: link.label.trim() } : {}),
      ...(link.note?.trim() ? { note: link.note.trim() } : {}),
    });
  }

  let maxX = 400;
  let maxY = 300;
  for (const n of nodes) {
    maxX = Math.max(maxX, n.x + 160);
    maxY = Math.max(maxY, n.y + 60);
  }

  return {
    nodes,
    edges,
    width: maxX + 40,
    height: maxY + 40,
  };
}