import {
  DESIGN_CANVAS_HEIGHT,
  DESIGN_CANVAS_WIDTH,
  getDesignLayoutNode,
  normalizeDesignDocument,
  type AdventurePackage,
  type DesignDocument,
  type DesignFloor,
} from "@qr-adventure/engine";
import type { AdventureGraph, GraphEdge, GraphNode } from "./adventureGraph";
import { uniqueEntityId } from "./slugId";

export const DEFAULT_FLOOR_ID = "default";

export function floorsEnabled(pkg: AdventurePackage): boolean {
  return (pkg.design?.floors?.length ?? 0) > 0;
}

export function listFloors(pkg: AdventurePackage): DesignFloor[] {
  return pkg.design?.floors ?? [];
}

export function floorIds(pkg: AdventurePackage): Set<string> {
  return new Set(listFloors(pkg).map((f) => f.id));
}

export function resolveActiveFloorId(pkg: AdventurePackage, activeFloorId: string | null): string {
  const floors = listFloors(pkg);
  if (floors.length === 0) {
    return DEFAULT_FLOOR_ID;
  }
  if (activeFloorId && floors.some((f) => f.id === activeFloorId)) {
    return activeFloorId;
  }
  return floors[0]!.id;
}

export function layoutNodeFloor(pkg: AdventurePackage, nodeId: string): string {
  return getDesignLayoutNode(pkg, nodeId)?.floor ?? DEFAULT_FLOOR_ID;
}

export function nodeVisibleOnFloor(
  pkg: AdventurePackage,
  nodeId: string,
  floorId: string,
): boolean {
  if (!floorsEnabled(pkg)) {
    return true;
  }
  return layoutNodeFloor(pkg, nodeId) === floorId;
}

export function filterGraphByFloor(
  pkg: AdventurePackage,
  graph: AdventureGraph,
  floorId: string,
): AdventureGraph {
  if (!floorsEnabled(pkg)) {
    return graph;
  }
  const nodes = graph.nodes.filter((n) => nodeVisibleOnFloor(pkg, n.id, floorId));
  const nodeSet = new Set(nodes.map((n) => n.id));
  const edges = graph.edges.filter((e) => {
    if (e.kind === "passage") {
      return nodeSet.has(e.from) && nodeSet.has(e.to);
    }
    return nodeSet.has(e.from) && nodeSet.has(e.to);
  });
  return { ...graph, nodes, edges };
}

export function floorCanvasSize(floor: DesignFloor | null): { width: number; height: number } {
  const width =
    floor?.width != null && floor.width > 0 ? floor.width : DESIGN_CANVAS_WIDTH;
  const height =
    floor?.height != null && floor.height > 0 ? floor.height : DESIGN_CANVAS_HEIGHT;
  return { width, height };
}

function withDesign(
  pkg: AdventurePackage,
  mutate: (design: DesignDocument) => DesignDocument,
): AdventurePackage {
  const base: DesignDocument = pkg.design ?? { layout: { version: 1 } };
  const normalized = normalizeDesignDocument(mutate({ ...base }));
  if (!normalized) {
    const { design: _d, ...rest } = pkg;
    return rest as AdventurePackage;
  }
  return { ...pkg, design: normalized };
}

export function ensureDefaultFloor(pkg: AdventurePackage): AdventurePackage {
  if (listFloors(pkg).length > 0) {
    return pkg;
  }
  return withDesign(pkg, (design) => ({
    ...design,
    floors: [
      {
        id: DEFAULT_FLOOR_ID,
        title: "Ground floor",
        image: "plans/ground.svg",
        width: DESIGN_CANVAS_WIDTH,
        height: DESIGN_CANVAS_HEIGHT,
      },
    ],
  }));
}

export function addFloor(pkg: AdventurePackage, title = "New floor"): AdventurePackage {
  const id = uniqueEntityId(pkg, slugFloorId(title));
  const floor: DesignFloor = {
    id,
    title,
    image: `plans/${id}.svg`,
    width: DESIGN_CANVAS_WIDTH,
    height: DESIGN_CANVAS_HEIGHT,
  };
  return withDesign(pkg, (design) => ({
    ...design,
    floors: [...(design.floors ?? []), floor],
  }));
}

function slugFloorId(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return slug || "floor";
}

export function updateFloor(
  pkg: AdventurePackage,
  floorId: string,
  patch: Partial<DesignFloor>,
): AdventurePackage {
  return withDesign(pkg, (design) => ({
    ...design,
    floors: (design.floors ?? []).map((f) => (f.id === floorId ? { ...f, ...patch } : f)),
  }));
}

export function removeFloor(pkg: AdventurePackage, floorId: string): AdventurePackage {
  if (floorId === DEFAULT_FLOOR_ID && listFloors(pkg).length <= 1) {
    return pkg;
  }
  return withDesign(pkg, (design) => {
    const floors = (design.floors ?? []).filter((f) => f.id !== floorId);
    const layout = design.layout;
    let nodes = layout?.nodes;
    if (nodes && floorId !== DEFAULT_FLOOR_ID) {
      nodes = Object.fromEntries(
        Object.entries(nodes).map(([key, node]) => [
          key,
          node.floor === floorId ? { ...node, floor: DEFAULT_FLOOR_ID } : node,
        ]),
      );
    }
    return {
      ...design,
      floors,
      ...(layout
        ? {
            layout: {
              ...layout,
              ...(nodes ? { nodes } : {}),
            },
          }
        : {}),
    };
  });
}

export function getFloor(pkg: AdventurePackage, floorId: string): DesignFloor | null {
  return listFloors(pkg).find((f) => f.id === floorId) ?? null;
}