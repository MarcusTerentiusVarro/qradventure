import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import { filterGraphByFloor, floorsEnabled, resolveActiveFloorId } from "./designFloors";
import { computeMapExportBounds } from "./exportMapBounds";
import { buildFlowEdges, buildFlowNodes, getFloorPlanBackdrop } from "./mapFlow";
import { mapReferenceBounds } from "./mapViewport";
import { floorPlanImageRect } from "./renderWorldMapCanvas";

const komtYaml = readFileSync(
  join(import.meta.dirname, "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("renderWorldMapCanvas", () => {
  it("floorPlanImageRect matches object-fit contain (KOMT alaprajz in 1200×800)", () => {
    const fitted = floorPlanImageRect(4522, 1205, 1200, 800);
    expect(fitted.width).toBeCloseTo(1200, 0);
    expect(fitted.height).toBeCloseTo(319.8, 0);
    expect(fitted.x).toBeCloseTo(0, 0);
    expect(fitted.y).toBeCloseTo(240.1, 0);
  });

  it("KOMT default floor has drawable bounds and floor plan URL", () => {
    const pkg = parseAdventurePackage(komtYaml);
    expect(floorsEnabled(pkg)).toBe(true);
    const floorId = resolveActiveFloorId(pkg, null);
    const graph = filterGraphByFloor(pkg, buildAdventureGraph(pkg), floorId);
    const nodes = buildFlowNodes(graph, pkg);
    const edges = buildFlowEdges(graph, "all");
    const floorBounds = mapReferenceBounds(pkg, floorId);
    const bounds = computeMapExportBounds(nodes, floorBounds);
    expect(bounds).not.toBeNull();
    expect(nodes.length).toBeGreaterThan(0);
    expect(edges.length).toBeGreaterThan(0);
    const backdrop = getFloorPlanBackdrop(pkg, floorId);
    expect(backdrop?.src).toContain("/adventures/komt/");
    expect(backdrop?.src).toContain("alaprajz");
  });
});