import type { GraphNode } from "./adventureGraph";

export const NODE_HALF_W = 72;
export const NODE_HALF_H = 22;
export const KIND_LABEL_ABOVE = 14;
export const NODE_PAD = 10;

export function nodeBounds(node: GraphNode): {
  left: number;
  right: number;
  top: number;
  bottom: number;
} {
  return {
    left: node.x - NODE_HALF_W,
    right: node.x + NODE_HALF_W,
    top: node.y - NODE_HALF_H - KIND_LABEL_ABOVE,
    bottom: node.y + NODE_HALF_H,
  };
}

export function nodesOverlap(a: GraphNode, b: GraphNode, gap = NODE_PAD): boolean {
  const ra = nodeBounds(a);
  const rb = nodeBounds(b);
  return !(
    ra.right + gap <= rb.left ||
    rb.right + gap <= ra.left ||
    ra.bottom + gap <= rb.top ||
    rb.bottom + gap <= ra.top
  );
}