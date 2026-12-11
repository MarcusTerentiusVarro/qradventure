import type { AdventurePackage } from "@qr-adventure/engine";
import type { Edge, Node } from "@xyflow/react";
import type { MapEntityNodeData } from "./components/MapEntityNode";
import type { AdventureGraph, GraphEdge, GraphEdgeKind, GraphNode } from "./adventureGraph";
import { floorCanvasSize, getFloor } from "./designFloors";
import { resolveFloorPlanSrc } from "./floorPlanUrl";
import { entityHasQrMapping } from "./qrCoverage";
import { roomMapRoles } from "./mapRoomRoles";

export type MapEdgeLayer = "all" | "gameplay" | "passages";

export type MapFlowEdgeData = {
  kind: GraphEdgeKind;
  passageLinkId?: string;
};

const GAMEPLAY_EDGE_KINDS = new Set<GraphEdgeKind>(["contains", "grants", "blocks", "random"]);

export function nodeDiameter(kind: GraphNode["kind"]): number {
  switch (kind) {
    case "room":
      return 62;
    case "monster":
      return 52;
    case "object":
      return 48;
    case "item":
      return 40;
    default:
      return 48;
  }
}

function edgeStroke(kind: GraphEdgeKind): string {
  switch (kind) {
    case "contains":
      return "#8b6914";
    case "grants":
      return "#7a221c";
    case "blocks":
      return "#4a2c6a";
    case "random":
      return "#6b4420";
    case "passage":
      return "#2d6a4f";
    default:
      return "#666";
  }
}

function edgeIncluded(edge: GraphEdge, layer: MapEdgeLayer): boolean {
  if (layer === "all") {
    return true;
  }
  if (layer === "passages") {
    return edge.kind === "passage";
  }
  return GAMEPLAY_EDGE_KINDS.has(edge.kind);
}

function edgeLabel(edge: GraphEdge, nodes: GraphNode[]): string | undefined {
  if (edge.kind === "passage" && edge.label?.trim()) {
    return edge.label.trim();
  }
  if (edge.kind === "blocks") {
    return "blocks";
  }
  if (edge.kind === "random") {
    return "random";
  }
  if (edge.kind === "grants") {
    const target = nodes.find((n) => n.id === edge.to);
    if (target?.label) {
      const t = target.label.length > 14 ? `${target.label.slice(0, 13)}…` : target.label;
      return t;
    }
  }
  return undefined;
}

/** React Flow uses `nodeOrigin` [0.5, 0.5] — position is the node center (matches graph x/y). */

export type FloorPlanBackdrop = {
  src: string;
  width: number;
  height: number;
};

/** Floor plan image for the viewport backdrop (not a React Flow node — keeps edges visible). */
export function getFloorPlanBackdrop(
  pkg: AdventurePackage,
  floorId: string,
): FloorPlanBackdrop | null {
  const floor = getFloor(pkg, floorId);
  if (!floor) {
    return null;
  }
  const src = resolveFloorPlanSrc(pkg.adventure.id, floor.image, floorId);
  if (!src) {
    return null;
  }
  const { width, height } = floorCanvasSize(floor);
  return { src, width, height };
}

/** Above this count, RF only renders visible nodes and hides long labels (D6 perf). */
export const LARGE_MAP_NODE_THRESHOLD = 50;

export function buildFlowNodes(
  graph: AdventureGraph,
  pkg: AdventurePackage,
): Node<MapEntityNodeData>[] {
  const compactLabels = graph.nodes.length > LARGE_MAP_NODE_THRESHOLD;
  return graph.nodes.map((node) => {
    const size = nodeDiameter(node.kind);
    const colon = node.id.indexOf(":");
    const entityId = colon >= 0 ? node.id.slice(colon + 1) : node.id;
    const roles = node.kind === "room" ? roomMapRoles(pkg, entityId) : null;
    return {
      id: node.id,
      type: "mapEntity",
      position: { x: node.x, y: node.y },
      width: size,
      height: size,
      data: {
        label: node.label,
        kind: node.kind,
        size,
        hasQr:
          node.kind === "room" || node.kind === "object"
            ? entityHasQrMapping(pkg, node.kind, entityId)
            : true,
        compactLabels,
        roomEntry: roles?.entry ?? false,
        roomHospital: roles?.hospital ?? false,
      },
      draggable: true,
      selectable: true,
    };
  });
}

export function flowPositionToLayoutCenter(
  position: { x: number; y: number },
): { x: number; y: number } {
  return { x: position.x, y: position.y };
}

export function buildFlowEdges(
  graph: AdventureGraph,
  layer: MapEdgeLayer,
  selectedPassageLinkId?: string | null,
): Edge[] {
  return graph.edges
    .filter((edge) => edgeIncluded(edge, layer))
    .map((edge, index) => {
      const isPassage = edge.kind === "passage";
      const passageLinkId = edge.passageLinkId;
      const id = isPassage && passageLinkId ? `passage:${passageLinkId}` : `${edge.from}-${edge.to}-${edge.kind}-${index}`;
      const label = edgeLabel(edge, graph.nodes);
      const selected = Boolean(isPassage && passageLinkId && passageLinkId === selectedPassageLinkId);
      return {
        id,
        source: edge.from,
        target: edge.to,
        type: "smoothstep",
        label,
        title: edge.note,
        selectable: isPassage,
        selected,
        style: {
          stroke: edgeStroke(edge.kind),
          strokeWidth: selected ? 4 : edge.kind === "passage" ? 2.5 : 2,
          strokeDasharray: edge.kind === "passage" ? "8 4" : undefined,
        },
        labelStyle: { fontSize: 10, fill: edgeStroke(edge.kind) },
        animated: edge.kind === "random",
        data: { kind: edge.kind, passageLinkId } satisfies MapFlowEdgeData,
      };
    });
}