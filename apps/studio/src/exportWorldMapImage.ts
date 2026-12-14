import type { Edge, Node } from "@xyflow/react";
import {
  computeMapExportBounds,
  type MapExportRect,
} from "./exportMapBounds";
import { renderWorldMapCanvas, type WorldMapFloorPlan } from "./renderWorldMapCanvas";

export { computeMapExportBounds, exportImageDimensions, MAP_EXPORT_PADDING_PX, unionRects } from "./exportMapBounds";

export type ExportWorldMapPngParams = {
  nodes: Node[];
  edges: Edge[];
  floorBounds: MapExportRect | null;
  floorPlan: WorldMapFloorPlan | null;
  pixelRatio?: number;
};

export async function exportWorldMapPng({
  nodes,
  edges,
  floorBounds,
  floorPlan,
  pixelRatio = 2,
}: ExportWorldMapPngParams): Promise<string> {
  const bounds = computeMapExportBounds(nodes, floorBounds);
  if (!bounds) {
    throw new Error("Nothing to export on this floor.");
  }
  return await renderWorldMapCanvas(nodes, edges, bounds, floorPlan, pixelRatio);
}

export function downloadPngDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}