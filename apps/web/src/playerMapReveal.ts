/** Stable 0..1 from a string (per-room reveal shape). */
export function hashUnit(seed: string, index: number): number {
  let h = 2166136261;
  const text = `${seed}#${index}`;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/** Closed blob path — irregular but stable; overlaps union via normal fill (no brightness stack). */
export function addIrregularRevealPath(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  baseRadius: number,
  roomId: string,
  wobble = 0.22,
  segments = 36,
): void {
  if (baseRadius <= 0) {
    return;
  }
  ctx.moveTo(centerX + baseRadius, centerY);
  for (let i = 1; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const wave = hashUnit(roomId, i);
    const radius = baseRadius * (1 - wobble * 0.5 + wave * wobble);
    ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
  }
  ctx.closePath();
}

export function fillIrregularReveal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  baseRadius: number,
  roomId: string,
  wobble?: number,
): void {
  ctx.beginPath();
  addIrregularRevealPath(ctx, centerX, centerY, baseRadius, roomId, wobble);
  ctx.fill();
}