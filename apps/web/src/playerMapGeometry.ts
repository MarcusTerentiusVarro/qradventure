/** Design canvas (floor W×H) fitted into the view — marker coords map to this box. */
export function floorPlanContainRect(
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

/** Floor plan bitmap contained inside a layout box (Studio `.map-floor-plan-img`). */
export function floorPlanImageRect(
  naturalWidth: number,
  naturalHeight: number,
  boxWidth: number,
  boxHeight: number,
): { x: number; y: number; width: number; height: number } {
  return floorPlanContainRect(naturalWidth, naturalHeight, boxWidth, boxHeight);
}

export function floorToScreen(
  floorX: number,
  floorY: number,
  floorWidth: number,
  floorHeight: number,
  fitted: { x: number; y: number; width: number; height: number },
): { x: number; y: number } {
  const scale = fitted.width / floorWidth;
  return {
    x: fitted.x + floorX * scale,
    y: fitted.y + floorY * scale,
  };
}