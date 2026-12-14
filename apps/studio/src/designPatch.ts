import {
  getDesignLayoutNode,
  normalizeDesignDocument,
  type AdventurePackage,
  type DesignDocument,
  type DesignLayout,
  type DesignLayoutNode,
} from "@qr-adventure/engine";
import { buildAdventureGraph } from "./adventureGraph";
import { mapFlowCenterToNormalized } from "./mapLayoutCoords";
import { parseMapNodeId } from "./mapNavigate";

export type LiveMapPositions = Record<string, { x: number; y: number }>;

function cloneLayout(pkg: AdventurePackage): DesignLayout {
  const layout = pkg.design?.layout;
  return {
    version: layout?.version ?? 1,
    ...(layout?.nodes ? { nodes: { ...layout.nodes } } : {}),
    ...(layout?.links ? { links: [...layout.links] } : {}),
  };
}

function applyDesign(pkg: AdventurePackage, design: DesignDocument | undefined): AdventurePackage {
  if (!design) {
    const { design: _removed, ...rest } = pkg;
    return rest as AdventurePackage;
  }
  return { ...pkg, design };
}

function withLayout(
  pkg: AdventurePackage,
  mutate: (layout: DesignLayout) => DesignLayout,
): AdventurePackage {
  const nextLayout = mutate(cloneLayout(pkg));
  const normalized = normalizeDesignDocument({
    ...(pkg.design ?? {}),
    layout: nextLayout,
  });
  return applyDesign(pkg, normalized);
}

/**
 * Writes layout entries for every graph node that does not have one yet, using the
 * current auto-layout coordinates. Call before map placement edits so existing
 * blobs are not reshuffled by overlap resolution.
 */
export function snapshotMissingLayoutNodes(pkg: AdventurePackage): AdventurePackage {
  const graph = buildAdventureGraph(pkg, { resolveOverlaps: false });
  let next = pkg;
  for (const node of graph.nodes) {
    if (getDesignLayoutNode(next, node.id)) {
      continue;
    }
    next = patchDesignNode(next, node.id, mapFlowCenterToNormalized({ x: node.x, y: node.y }));
  }
  return next;
}

/** Persist the positions currently shown on the React Flow canvas into design.layout. */
export function freezeLiveMapLayout(
  pkg: AdventurePackage,
  livePositions: LiveMapPositions,
): AdventurePackage {
  let next = pkg;
  for (const [nodeId, center] of Object.entries(livePositions)) {
    if (!parseMapNodeId(nodeId)) {
      continue;
    }
    next = patchDesignNode(next, nodeId, mapFlowCenterToNormalized(center));
  }
  return next;
}

export function setDesignNodeGeo(
  pkg: AdventurePackage,
  nodeId: string,
  geo: DesignLayoutNode["geo"] | undefined,
): AdventurePackage {
  const key = nodeId.trim();
  const prev = getDesignLayoutNode(pkg, key);
  if (!prev) {
    return pkg;
  }
  const node: DesignLayoutNode = { ...prev };
  if (geo && Number.isFinite(geo.lat) && Number.isFinite(geo.lng)) {
    node.geo = { lat: geo.lat, lng: geo.lng };
  } else {
    delete node.geo;
  }
  return withLayout(pkg, (layout) => ({
    ...layout,
    nodes: { ...(layout.nodes ?? {}), [key]: node },
  }));
}

export function patchDesignNode(
  pkg: AdventurePackage,
  nodeId: string,
  position: Pick<DesignLayoutNode, "x" | "y">,
  options?: { floor?: string },
): AdventurePackage {
  const key = nodeId.trim();
  const prev = getDesignLayoutNode(pkg, key);
  const floor = options?.floor ?? prev?.floor;
  const node: DesignLayoutNode = {
    x: position.x,
    y: position.y,
    ...(floor ? { floor } : {}),
    ...(prev?.geo ? { geo: prev.geo } : {}),
    ...(prev?.note ? { note: prev.note } : {}),
  };
  return withLayout(pkg, (layout) => ({
    ...layout,
    nodes: { ...(layout.nodes ?? {}), [key]: node },
  }));
}

/** Move a saved map node key when an entity id is renamed in the sidebar. */
export function renameDesignLayoutNodeId(
  pkg: AdventurePackage,
  kind: "room" | "object" | "monster" | "item",
  oldEntityId: string,
  newEntityId: string,
): AdventurePackage {
  const oldKey = `${kind}:${oldEntityId.trim()}`;
  const newKey = `${kind}:${newEntityId.trim()}`;
  if (oldKey === newKey) {
    return pkg;
  }
  return withLayout(pkg, (layout) => {
    const nodes = { ...layout.nodes };
    const saved = nodes[oldKey];
    if (saved) {
      delete nodes[oldKey];
      nodes[newKey] = saved;
    }
    const links = (layout.links ?? []).map((link) => {
      let { from, to } = link;
      if (from === oldKey) {
        from = newKey;
      }
      if (to === oldKey) {
        to = newKey;
      }
      if (from === link.from && to === link.to) {
        return link;
      }
      return { ...link, from, to };
    });
    return {
      ...layout,
      nodes: nodes && Object.keys(nodes).length > 0 ? nodes : undefined,
      links: links.length > 0 ? links : layout.links,
    };
  });
}

export function removeDesignNode(pkg: AdventurePackage, nodeId: string): AdventurePackage {
  const key = nodeId.trim();
  if (!pkg.design?.layout?.nodes?.[key]) {
    return pkg;
  }
  return withLayout(pkg, (layout) => {
    const nodes = { ...layout.nodes };
    delete nodes[key];
    return { ...layout, nodes: Object.keys(nodes).length > 0 ? nodes : undefined };
  });
}

export function clearDesignLayoutNodes(pkg: AdventurePackage): AdventurePackage {
  if (!pkg.design?.layout?.nodes || Object.keys(pkg.design.layout.nodes).length === 0) {
    return pkg;
  }
  return withLayout(pkg, (layout) => ({
    ...layout,
    nodes: undefined,
  }));
}

/** Auto-layout preview position → normalized layout entry (place_near). */
export function ensureDesignNodePosition(
  pkg: AdventurePackage,
  nodeId: string,
  floorId?: string,
): AdventurePackage {
  const key = nodeId.trim();
  if (getDesignLayoutNode(pkg, key)) {
    if (floorId && getDesignLayoutNode(pkg, key)?.floor !== floorId) {
      const prev = getDesignLayoutNode(pkg, key)!;
      return patchDesignNode(pkg, key, { x: prev.x, y: prev.y }, { floor: floorId });
    }
    return pkg;
  }
  const graph = buildAdventureGraph(pkg, { resolveOverlaps: false });
  const graphNode = graph.nodes.find((n) => n.id === key);
  if (!graphNode) {
    return pkg;
  }
  const norm = mapFlowCenterToNormalized({ x: graphNode.x, y: graphNode.y });
  return patchDesignNode(pkg, key, norm, floorId ? { floor: floorId } : undefined);
}