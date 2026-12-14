const sessionPreview = new Map<string, string>();

/** Session-only preview URL from a file picker (not saved in YAML). */
export function setFloorPlanPreview(floorId: string, dataUrl: string): void {
  sessionPreview.set(floorId, dataUrl);
}

export function clearFloorPlanPreview(floorId: string): void {
  sessionPreview.delete(floorId);
}

export function resolveFloorPlanSrc(
  adventureId: string,
  imagePath: string | undefined,
  floorId: string,
): string | null {
  const preview = sessionPreview.get(floorId);
  if (preview) {
    return preview;
  }
  const path = imagePath?.trim();
  if (!path || !adventureId.trim()) {
    return null;
  }
  const normalized = path.replace(/^\/+/, "");
  if (normalized.includes("..")) {
    return null;
  }
  return `/adventures/${encodeURIComponent(adventureId.trim())}/${normalized
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")}`;
}