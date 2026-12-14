import type { Rect } from "@xyflow/react";
import { describe, expect, it } from "vitest";
import { computeMapExportBounds, exportImageDimensions, unionRects } from "./exportMapBounds";

describe("exportMapBounds", () => {
  it("unionRects encloses both rectangles", () => {
    const a: Rect = { x: 0, y: 0, width: 100, height: 50 };
    const b: Rect = { x: 80, y: 30, width: 40, height: 90 };
    expect(unionRects(a, b)).toEqual({ x: 0, y: 0, width: 120, height: 120 });
  });

  it("computeMapExportBounds uses floor when no nodes", () => {
    const floor = { x: 0, y: 0, width: 1200, height: 800 };
    expect(computeMapExportBounds([], floor)).toEqual(floor);
  });

  it("exportImageDimensions caps very large maps", () => {
    const dim = exportImageDimensions({ x: 0, y: 0, width: 8000, height: 6000 }, 0);
    expect(Math.max(dim.width, dim.height)).toBeLessThanOrEqual(4096);
  });
});