/** Round wall-clock instant to the nearest whole minute (≥30s rounds up). */
export function roundInstantToNearestMinute(epochMs: number): number {
  const d = new Date(epochMs);
  const seconds = d.getSeconds();
  d.setSeconds(0, 0);
  let minuteStart = d.getTime();
  if (seconds >= 30) {
    minuteStart += 60_000;
  }
  return minuteStart;
}

/** Expiry at whole-minute boundary: rounded start + full duration_minutes. */
export function computeTimerExpiresAt(durationMinutes: number, nowMs = Date.now()): string {
  const startMs = roundInstantToNearestMinute(nowMs);
  const durationMs = Math.round(durationMinutes * 60_000);
  return new Date(startMs + durationMs).toISOString();
}

/** Player-facing clock time without seconds. */
export function formatTimerTimeForPlayer(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}