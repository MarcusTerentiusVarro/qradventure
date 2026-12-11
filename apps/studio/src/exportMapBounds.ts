import { getNodesBounds, type Node, type Rect } from "@xyflow/react";

export const MAP_EXPORT_PADDING_PX = 48;
const MAX_EXPORT_DIMENSION = 4096;

export type MapExportRect = Rect;

export function unionRects(a: MapExportRect, b: MapExportRect): MapExportRect {
  const x1 = Math.min(a.x, b.x);
  const y1 = Math.min(a.y, b.y);
  const x2 = Math.max(a.x + a.width, b.x + b.width);
  const y2 = Math.max(a.y + a.height, b.y + b.height);
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

/** Bounds that include floor plan (0,0–W,H) and all node positions on the current floor. */
export function computeMapExportBounds(
  nodes: Node[],
  floorBounds: MapExportRect | null,
): MapExportRect | null {
  let bounds: MapExportRect | null = floorBounds ? { ...floorBounds } : null;
  if (nodes.length > 0) {
    const nodeBounds = getNodesBounds(nodes);
    if (nodeBounds.width > 0 && nodeBounds.height > 0) {
      bounds = bounds ? unionRects(bounds, nodeBounds) : nodeBounds;
    }
  }
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    return null;
  }
  return bounds;
}

export function exportImageDimensions(bounds: MapExportRect, padding = MAP_EXPORT_PADDING_PX): {
  width: number;
  height: number;
} {
  const rawW = bounds.width + padding * 2;
  const rawH = bounds.height + padding * 2;
  const scale = Math.min(1, MAX_EXPORT_DIMENSION / Math.max(rawW, rawH));
  return {
    width: Math.max(1, Math.round(rawW * scale)),
    height: Math.max(1, Math.round(rawH * scale)),
  };
}