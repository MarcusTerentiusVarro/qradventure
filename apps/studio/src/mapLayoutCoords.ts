import { canvasCenterToNormalized } from "@qr-adventure/engine";
import type { CoordinateExtent } from "@xyflow/react";

/** World map extends beyond the 1200×800 design reference (NW / pan). */
export const MAP_FLOW_EXTENT: CoordinateExtent = [
  [-16000, -12000],
  [16000, 12000],
];

/** Normalize map click/drag positions without clamping to [0, 1] (supports pan + NW placement). */
export function mapFlowCenterToNormalized(center: { x: number; y: number }): {
  x: number;
  y: number;
} {
  return canvasCenterToNormalized(center.x, center.y, { clamp: false });
}