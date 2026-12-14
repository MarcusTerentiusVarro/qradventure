import { describe, expect, it } from "vitest";
import { mapFlowCenterToNormalized } from "./mapLayoutCoords";

describe("mapFlowCenterToNormalized", () => {
  it("does not clamp negative flow coordinates (NW of default layout)", () => {
    const a = mapFlowCenterToNormalized({ x: -40, y: -60 });
    const b = mapFlowCenterToNormalized({ x: 80, y: 50 });
    expect(a.x).toBeLessThan(0);
    expect(a.y).toBeLessThan(0);
    expect(b.x).not.toBeCloseTo(a.x);
    expect(b.y).not.toBeCloseTo(a.y);
  });
});