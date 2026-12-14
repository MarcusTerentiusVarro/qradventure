import type { StudioSection } from "./projectContext";
import type { GraphNodeKind } from "./adventureGraph";

export function parseMapNodeId(
  nodeId: string,
): { kind: GraphNodeKind; entityId: string } | null {
  const colon = nodeId.indexOf(":");
  if (colon < 1) {
    return null;
  }
  const kind = nodeId.slice(0, colon) as GraphNodeKind;
  const entityId = nodeId.slice(colon + 1);
  if (!entityId) {
    return null;
  }
  if (kind !== "room" && kind !== "object" && kind !== "monster" && kind !== "item") {
    return null;
  }
  return { kind, entityId };
}

export function sectionForMapNode(nodeId: string): StudioSection | null {
  const parsed = parseMapNodeId(nodeId);
  if (!parsed) {
    return null;
  }
  switch (parsed.kind) {
    case "room":
      return "locations";
    case "object":
      return "objects";
    case "item":
      return "items";
    case "monster":
      return "monsters";
    default:
      return null;
  }
}

export function entityIdFromMapNode(nodeId: string): string | null {
  return parseMapNodeId(nodeId)?.entityId ?? null;
}