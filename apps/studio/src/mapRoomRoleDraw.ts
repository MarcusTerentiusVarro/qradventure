import { MAP_ROLE_BADGE_SIZE_PX } from "./components/MapRoomRoleBadge";

const BADGE_HALF = MAP_ROLE_BADGE_SIZE_PX / 2;

export function drawRoomRoleBadges(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  nodeRadius: number,
  roles: { entry: boolean; hospital: boolean },
): void {
  if (!roles.entry && !roles.hospital) {
    return;
  }
  const offset = nodeRadius * 0.82;
  if (roles.entry) {
    drawBadge(ctx, centerX - offset, centerY - offset, "entry");
  }
  if (roles.hospital) {
    drawBadge(ctx, centerX + offset, centerY + offset, "hospital");
  }
}

const HOSPITAL_RED = "#7a221c";
const BADGE_CREAM = "#fff9e8";
const ENTRY_GREEN = "#1b6b4a";

function drawBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: "entry" | "hospital",
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, BADGE_HALF, 0, Math.PI * 2);
  if (kind === "hospital") {
    ctx.fillStyle = BADGE_CREAM;
    ctx.fill();
    ctx.strokeStyle = HOSPITAL_RED;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = HOSPITAL_RED;
  } else {
    ctx.fillStyle = ENTRY_GREEN;
    ctx.fill();
    ctx.strokeStyle = "rgba(26, 15, 8, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = BADGE_CREAM;
  }
  if (kind === "entry") {
    const w = BADGE_HALF * 0.95;
    const roofY = y - w * 0.55;
    const baseY = y + w * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, roofY);
    ctx.lineTo(x + w, y - w * 0.05);
    ctx.lineTo(x + w, baseY);
    ctx.lineTo(x + w * 0.35, baseY);
    ctx.lineTo(x + w * 0.35, y + w * 0.15);
    ctx.lineTo(x - w * 0.35, y + w * 0.15);
    ctx.lineTo(x - w * 0.35, baseY);
    ctx.lineTo(x - w, baseY);
    ctx.lineTo(x - w, y - w * 0.05);
    ctx.closePath();
    ctx.fill();
  } else {
    const arm = BADGE_HALF * 0.52;
    const thick = BADGE_HALF * 0.44;
    ctx.beginPath();
    ctx.arc(x, y, BADGE_HALF - 0.75, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillRect(x - thick / 2, y - arm, thick, arm * 2);
    ctx.fillRect(x - arm, y - thick / 2, arm * 2, thick);
  }
  ctx.restore();
}