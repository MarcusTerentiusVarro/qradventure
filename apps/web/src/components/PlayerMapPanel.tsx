import type { PlayerMapMarkerRole, PlayerMapView } from "@qr-adventure/engine";
import { PLAYER_MAP_CONFIG } from "@qr-adventure/engine";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  floorPlanContainRect,
  floorPlanImageRect,
  floorToScreen,
} from "../playerMapGeometry";
import { useAdventureSceneImage } from "../useAdventureSceneImage";
import { fillIrregularReveal, hashUnit } from "../playerMapReveal";

type Props = {
  adventureId: string;
  map: PlayerMapView;
  floorLabel: (title: string) => string;
};

function markerRoleBadges(role: PlayerMapMarkerRole): ("entry" | "hospital")[] {
  switch (role) {
    case "entry":
      return ["entry"];
    case "hospital":
      return ["hospital"];
    case "entry_and_hospital":
      return ["entry", "hospital"];
    default:
      return [];
  }
}

function traceWobblyCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  seed: string,
  wobble: number,
  segments = 28,
): void {
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const wave = hashUnit(seed, i);
    const r = radius * (1 - wobble * 0.5 + wave * wobble);
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

/** Current position — large RPG map pin (red). */
function drawYouAreHereMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fill: string,
  stroke: string,
): void {
  const w = 44 * scale;
  const h = 56 * scale;
  const tipY = y + h * 0.45;
  const topY = y - h * 0.55;
  const nudge = (idx: number, amp: number) => (hashUnit("you-are-here", idx) - 0.5) * amp * scale;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + nudge(0, 2), tipY + nudge(1, 2));
  ctx.lineTo(x - w * 0.55 + nudge(2, 3), topY + h * 0.25 + nudge(3, 2));
  ctx.lineTo(x - w * 0.35 + nudge(4, 2), topY + nudge(5, 2));
  ctx.lineTo(x + w * 0.35 + nudge(6, 2), topY + nudge(7, 2));
  ctx.lineTo(x + w * 0.55 + nudge(8, 3), topY + h * 0.25 + nudge(9, 2));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, 2.8 * scale);
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, topY + h * 0.08, w * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = "#ffc9c4";
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

/** Visited location — hand-sketched waypoint (per-room stable wobble). */
function drawLocationIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fill: string,
  stroke: string,
  roomId: string,
): void {
  const outer = 26 * scale;
  const inner = 14 * scale;
  const dotR = 4.5 * scale;
  const dotOx = (hashUnit(roomId, 60) - 0.5) * 4 * scale;
  const dotOy = (hashUnit(roomId, 61) - 0.5) * 4 * scale;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  traceWobblyCircle(ctx, x, y, outer, `${roomId}:outer`, 0.18);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.4, 2.4 * scale);
  ctx.stroke();

  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  traceWobblyCircle(
    ctx,
    x + 0.6 * scale,
    y - 0.5 * scale,
    outer * 0.97,
    `${roomId}:outer2`,
    0.14,
  );
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  traceWobblyCircle(ctx, x, y, inner, `${roomId}:inner`, 0.2);
  ctx.fillStyle = "#fff9e8";
  ctx.fill();
  ctx.lineWidth = Math.max(1, 1.8 * scale);
  ctx.stroke();

  ctx.beginPath();
  traceWobblyCircle(ctx, x + dotOx, y + dotOy, dotR, `${roomId}:dot`, 0.22);
  ctx.fillStyle = stroke;
  ctx.fill();
  ctx.restore();
}

function drawRoleBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: "entry" | "hospital",
  scale: number,
  sizeFactor = 1,
): void {
  const r = 16 * scale * sizeFactor;
  const bx = x + (kind === "entry" ? -r * 1.15 : r * 1.15);
  const by = y - r * 1.45;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  if (kind === "hospital") {
    ctx.fillStyle = "#fff9e8";
    ctx.fill();
    ctx.strokeStyle = "#7a221c";
    ctx.lineWidth = Math.max(2, 3.2 * scale * sizeFactor);
    ctx.stroke();
    ctx.strokeStyle = "#7a221c";
    const t = r * 0.42;
    ctx.lineWidth = Math.max(1.8, 2.8 * scale * sizeFactor);
    ctx.beginPath();
    ctx.moveTo(bx - t, by);
    ctx.lineTo(bx + t, by);
    ctx.moveTo(bx, by - t);
    ctx.lineTo(bx, by + t);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#1b6b4a";
    ctx.fill();
    ctx.strokeStyle = "#0d3d28";
    ctx.lineWidth = Math.max(1.5, 2 * scale * sizeFactor);
    ctx.stroke();
    ctx.fillStyle = "#fff9e8";
    const s = r * 0.55;
    ctx.beginPath();
    ctx.moveTo(bx, by - s * 0.85);
    ctx.lineTo(bx - s * 0.85, by - s * 0.05);
    ctx.lineTo(bx - s * 0.85, by + s * 0.55);
    ctx.lineTo(bx + s * 0.85, by + s * 0.55);
    ctx.lineTo(bx + s * 0.85, by - s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx, by - s * 0.85);
    ctx.lineTo(bx + s * 0.75, by - s * 0.05);
    ctx.lineTo(bx - s * 0.85, by - s * 0.05);
    ctx.fill();
  }
  ctx.restore();
}

function drawPassageLines(
  ctx: CanvasRenderingContext2D,
  passages: PlayerMapView["passages"],
  floorW: number,
  floorH: number,
  layout: ReturnType<typeof floorPlanContainRect>,
  scale: number,
): void {
  if (passages.length === 0) {
    return;
  }
  const cfg = PLAYER_MAP_CONFIG.passage;
  ctx.save();
  ctx.strokeStyle = cfg.stroke;
  ctx.lineWidth = Math.max(1.25, cfg.line_width * scale);
  ctx.setLineDash(cfg.dash.map((segment) => segment * scale));
  ctx.lineCap = "round";
  for (const link of passages) {
    const from = floorToScreen(link.from_x, link.from_y, floorW, floorH, layout);
    const to = floorToScreen(link.to_x, link.to_y, floorW, floorH, layout);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function PlayerMapPanel({ adventureId, map, floorLabel }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [floorImage, setFloorImage] = useState<HTMLImageElement | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  const activeFloor = map.floors.find((f) => f.id === map.active_floor_id) ?? map.floors[0];
  const floorImageSrc = useAdventureSceneImage(adventureId, activeFloor?.image);

  useEffect(() => {
    if (!floorImageSrc) {
      setFloorImage(null);
      if (activeFloor?.image) {
        setRenderError(null);
      }
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setFloorImage(img);
      setRenderError(null);
    };
    img.onerror = () => {
      setFloorImage(null);
      setRenderError("Floor plan image failed to load.");
    };
    img.src = floorImageSrc;
  }, [activeFloor?.image, floorImageSrc]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || !activeFloor) {
      return;
    }
    const cssW = wrap.clientWidth;
    const cssH = Math.max(220, Math.min(420, Math.round(cssW * 0.62)));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const floorW = activeFloor.width;
    const floorH = activeFloor.height;
    const layout = floorPlanContainRect(floorW, floorH, cssW, cssH);
    const scale = layout.width / floorW;
    const revealR = map.reveal_radius_px * scale;
    const wobble = PLAYER_MAP_CONFIG.reveal_wobble;

    const bg = ctx.createLinearGradient(0, 0, 0, cssH);
    bg.addColorStop(0, PLAYER_MAP_CONFIG.hidden_background);
    bg.addColorStop(1, PLAYER_MAP_CONFIG.hidden_background_bottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const discovered = map.markers.filter((m) => m.discovered);
    if (discovered.length > 0) {
      const mask = document.createElement("canvas");
      mask.width = canvas.width;
      mask.height = canvas.height;
      const maskCtx = mask.getContext("2d");
      const floorLayer = document.createElement("canvas");
      floorLayer.width = canvas.width;
      floorLayer.height = canvas.height;
      const floorCtx = floorLayer.getContext("2d");
      if (!maskCtx || !floorCtx) {
        return;
      }
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      floorCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      maskCtx.fillStyle = "#ffffff";
      for (const marker of discovered) {
        const p = floorToScreen(marker.x, marker.y, floorW, floorH, layout);
        fillIrregularReveal(maskCtx, p.x, p.y, revealR, marker.room_id, wobble);
      }

      if (floorImage) {
        const nw = floorImage.naturalWidth || floorW;
        const nh = floorImage.naturalHeight || floorH;
        const imageFit = floorPlanImageRect(nw, nh, layout.width, layout.height);
        floorCtx.drawImage(
          floorImage,
          layout.x + imageFit.x,
          layout.y + imageFit.y,
          imageFit.width,
          imageFit.height,
        );
      } else {
        floorCtx.fillStyle = "#faf4e6";
        floorCtx.fillRect(layout.x, layout.y, layout.width, layout.height);
      }
      drawPassageLines(floorCtx, map.passages, floorW, floorH, layout, scale);

      ctx.save();
      ctx.drawImage(floorLayer, 0, 0, cssW, cssH);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, cssW, cssH);
      ctx.restore();
    }

    const markerColors = PLAYER_MAP_CONFIG.marker;

    for (const marker of map.markers) {
      if (!marker.discovered) {
        continue;
      }
      const p = floorToScreen(marker.x, marker.y, floorW, floorH, layout);
      if (marker.is_current) {
        drawYouAreHereMarker(
          ctx,
          p.x,
          p.y - 16 * scale,
          scale,
          markerColors.you_are_here_fill,
          markerColors.you_are_here_stroke,
        );
        for (const badge of markerRoleBadges(marker.role)) {
          drawRoleBadge(ctx, p.x, p.y - 16 * scale, badge, scale, 1.35);
        }
        ctx.font = `600 ${Math.max(13, 16 * scale)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const currentMetrics = ctx.measureText(marker.title);
        const currentPad = 4;
        const currentBoxW = currentMetrics.width + currentPad * 2;
        const currentBoxH = 22 + currentPad;
        const currentLy = p.y + 44 * scale;
        ctx.fillStyle = markerColors.you_are_here_ring;
        ctx.fillRect(p.x - currentBoxW / 2, currentLy, currentBoxW, currentBoxH);
        ctx.fillStyle = "#fff9e8";
        ctx.fillText(marker.title, p.x, currentLy + currentPad * 0.5);
      } else {
        const fill = marker.muted ? markerColors.location_muted_fill : markerColors.location_fill;
        const stroke = marker.muted
          ? markerColors.location_muted_stroke
          : markerColors.location_stroke;
        drawLocationIcon(ctx, p.x, p.y, scale, fill, stroke, marker.room_id);
        for (const badge of markerRoleBadges(marker.role)) {
          const badgeScale = marker.muted ? 1.0 : 1.1;
          drawRoleBadge(ctx, p.x, p.y - 26 * scale, badge, scale, badgeScale);
        }
        ctx.font = `${Math.max(11, 13 * scale)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const metrics = ctx.measureText(marker.title);
        const pad = 3;
        const boxW = metrics.width + pad * 2;
        const boxH = 18 + pad;
        const ly = p.y + 32 * scale;
        ctx.fillStyle = marker.muted ? "rgba(18, 10, 6, 0.38)" : "rgba(18, 10, 6, 0.82)";
        ctx.fillRect(p.x - boxW / 2, ly, boxW, boxH);
        ctx.fillStyle = marker.muted ? "rgba(255, 249, 232, 0.72)" : "#fff9e8";
        ctx.fillText(marker.title, p.x, ly + pad * 0.35);
      }
    }
  }, [activeFloor, floorImage, map]);

  useEffect(() => {
    paint();
    const wrap = wrapRef.current;
    if (!wrap) {
      return;
    }
    const ro = new ResizeObserver(() => paint());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [paint]);

  if (!activeFloor) {
    return <p className="player-map-empty">No floor plan.</p>;
  }

  return (
    <div className="player-map-panel">
      <p className="player-map-floor-label">{floorLabel(activeFloor.title)}</p>
      <div ref={wrapRef} className="player-map-canvas-wrap">
        <canvas ref={canvasRef} className="player-map-canvas" role="img" aria-label="Map" />
      </div>
      {renderError ? <p className="player-map-error">{renderError}</p> : null}
    </div>
  );
}