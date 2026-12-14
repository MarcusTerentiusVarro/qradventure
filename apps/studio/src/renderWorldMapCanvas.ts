import {
  getSmoothStepPath,
  getViewportForBounds,
  Position,
  type Edge,
  type Node,
} from "@xyflow/react";
import type { MapEntityNodeData } from "./components/MapEntityNode";
import {
  exportImageDimensions,
  MAP_EXPORT_PADDING_PX,
  type MapExportRect,
} from "./exportMapBounds";
import { drawRoomRoleBadges } from "./mapRoomRoleDraw";

export type WorldMapFloorPlan = {
  src: string;
  width: number;
  height: number;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => void img.decode().then(() => resolve(img)).catch(() => resolve(img));
    img.onerror = () => reject(new Error(`Could not load floor plan image (${src}).`));
    img.src = src;
  });
}

function nodeFill(kind: MapEntityNodeData["kind"]): string {
  switch (kind) {
    case "object":
      return "#fff9e8";
    case "monster":
      return "#edd8d8";
    case "item":
      return "#f3e8f8";
    default:
      return "#e8dcc0";
  }
}

function nodeStroke(kind: MapEntityNodeData["kind"]): string {
  switch (kind) {
    case "object":
      return "#9a7b2c";
    case "monster":
      return "#5c1510";
    case "item":
      return "#7a221c";
    default:
      return "#8b6914";
  }
}

/** Same layout as `.map-floor-plan-img { object-fit: contain }` in the studio map. */
export function floorPlanImageRect(
  naturalWidth: number,
  naturalHeight: number,
  boxWidth: number,
  boxHeight: number,
): { x: number; y: number; width: number; height: number } {
  if (naturalWidth <= 0 || naturalHeight <= 0 || boxWidth <= 0 || boxHeight <= 0) {
    return { x: 0, y: 0, width: boxWidth, height: boxHeight };
  }
  const scale = Math.min(boxWidth / naturalWidth, boxHeight / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return {
    x: (boxWidth - width) / 2,
    y: (boxHeight - height) / 2,
    width,
    height,
  };
}

function edgeStyle(edge: Edge): {
  stroke: string;
  strokeWidth: number;
  dash: number[];
} {
  const style = edge.style ?? {};
  const stroke = typeof style.stroke === "string" ? style.stroke : "#666666";
  const strokeWidth = typeof style.strokeWidth === "number" ? style.strokeWidth : 2;
  const dashRaw = style.strokeDasharray;
  const dash =
    typeof dashRaw === "string"
      ? dashRaw
          .split(/[\s,]+/)
          .map((part) => Number(part))
          .filter((n) => Number.isFinite(n))
      : [];
  return { stroke, strokeWidth, dash };
}

/** Rasterize map content to a PNG data URL (no DOM capture). */
export async function renderWorldMapCanvas(
  nodes: Node[],
  edges: Edge[],
  bounds: MapExportRect,
  floorPlan: WorldMapFloorPlan | null,
  pixelRatio = 2,
): Promise<string> {
  const { width, height } = exportImageDimensions(bounds);
  const viewport = getViewportForBounds(
    bounds,
    width,
    height,
    0.05,
    8,
    MAP_EXPORT_PADDING_PX,
  );

  const toCanvas = (flowX: number, flowY: number): { x: number; y: number } => ({
    x: flowX * viewport.zoom + viewport.x,
    y: flowY * viewport.zoom + viewport.y,
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * pixelRatio));
  canvas.height = Math.max(1, Math.round(height * pixelRatio));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas is not available.");
  }
  ctx.scale(pixelRatio, pixelRatio);
  ctx.fillStyle = "#faf4e6";
  ctx.fillRect(0, 0, width, height);

  if (floorPlan) {
    const img = await loadImage(floorPlan.src);
    const boxTopLeft = toCanvas(0, 0);
    const boxBottomRight = toCanvas(floorPlan.width, floorPlan.height);
    const boxW = boxBottomRight.x - boxTopLeft.x;
    const boxH = boxBottomRight.y - boxTopLeft.y;
    const fitted = floorPlanImageRect(
      img.naturalWidth,
      img.naturalHeight,
      boxW,
      boxH,
    );
    ctx.drawImage(
      img,
      boxTopLeft.x + fitted.x,
      boxTopLeft.y + fitted.y,
      fitted.width,
      fitted.height,
    );
  }

  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  for (const edge of edges) {
    const source = nodeById.get(edge.source);
    const target = nodeById.get(edge.target);
    if (!source || !target) {
      continue;
    }
    const from = toCanvas(source.position.x, source.position.y);
    const to = toCanvas(target.position.x, target.position.y);
    const [path, labelX, labelY] = getSmoothStepPath({
      sourceX: from.x,
      sourceY: from.y,
      targetX: to.x,
      targetY: to.y,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      borderRadius: 8 * viewport.zoom,
    });
    const { stroke, strokeWidth, dash } = edgeStyle(edge);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, strokeWidth * viewport.zoom);
    ctx.setLineDash(dash.map((segment) => segment * viewport.zoom));
    ctx.stroke(new Path2D(path));
    if (edge.label) {
      ctx.setLineDash([]);
      ctx.font = `${Math.max(9, 10 * viewport.zoom)}px system-ui, sans-serif`;
      ctx.fillStyle = stroke;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(edge.label), labelX, labelY);
    }
  }

  ctx.setLineDash([]);

  for (const node of nodes) {
    const data = node.data as MapEntityNodeData;
    const size = data.size ?? node.width ?? 48;
    const center = toCanvas(node.position.x, node.position.y);
    const radius = (size / 2) * viewport.zoom;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = nodeFill(data.kind);
    ctx.fill();
    ctx.lineWidth = Math.max(1, 2 * viewport.zoom);
    ctx.strokeStyle = nodeStroke(data.kind);
    ctx.stroke();

    const kindFont = `${Math.max(8, 9 * viewport.zoom)}px system-ui, sans-serif`;
    ctx.font = kindFont;
    ctx.fillStyle = "#4a3520";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(data.kind, center.x, center.y - radius * 0.25);

    if (!data.compactLabels && data.label) {
      const labelFont = `${Math.max(7, 8 * viewport.zoom)}px system-ui, sans-serif`;
      ctx.font = labelFont;
      const maxWidth = radius * 1.8;
      const label =
        data.label.length > 18 ? `${data.label.slice(0, 17)}…` : data.label;
      ctx.fillText(label, center.x, center.y + radius * 0.35, maxWidth);
    }

    if (data.kind === "room") {
      drawRoomRoleBadges(ctx, center.x, center.y, radius, {
        entry: data.roomEntry === true,
        hospital: data.roomHospital === true,
      });
    }
  }

  return canvas.toDataURL("image/png");
}