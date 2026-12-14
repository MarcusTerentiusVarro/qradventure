import {
  DESIGN_CANVAS_HEIGHT,
  DESIGN_CANVAS_WIDTH,
  type AdventurePackage,
} from "@qr-adventure/engine";
import { floorCanvasSize, getFloor } from "./designFloors";

export const MAP_VIEW_FIT_PADDING = 0.12;

/** Pixel size of the reference map (floor plan when floors are enabled). */
export function mapReferenceCanvasSize(
  pkg: AdventurePackage,
  floorId: string,
): { width: number; height: number } {
  const floor = getFloor(pkg, floorId);
  if (floor) {
    return floorCanvasSize(floor);
  }
  return { width: DESIGN_CANVAS_WIDTH, height: DESIGN_CANVAS_HEIGHT };
}

/** Flow-space bounds for the design canvas (origin top-left, matches floor-plan backdrop). */
export function mapReferenceBounds(
  pkg: AdventurePackage,
  floorId: string,
): { x: number; y: number; width: number; height: number } {
  const { width, height } = mapReferenceCanvasSize(pkg, floorId);
  return { x: 0, y: 0, width, height };
}