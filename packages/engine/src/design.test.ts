import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DESIGN_CANVAS_HEIGHT,
  DESIGN_CANVAS_WIDTH,
  canvasCenterToNormalized,
  designValidationIssues,
  getDesignCanvasPosition,
  normalizeDesignDocument,
} from "./design.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import type { AdventurePackage } from "./types.js";
import { assertValidAdventurePackage, validateAdventurePackage } from "./validate.js";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("design document", () => {
  it("parses optional design block and validates with package", () => {
    const pkg = parseAdventurePackage(towerYaml);
    expect(pkg.design).toBeUndefined();
    assertValidAdventurePackage(pkg);

    const withDesign: AdventurePackage = {
      ...pkg,
      design: normalizeDesignDocument({
        layout: {
          version: 1,
          nodes: {
            "room:entrance_hall": { x: 0.1, y: 0.2 },
            "room:library": { x: 0.5, y: 0.25, floor: "default" },
          },
          links: [
            {
              from: "room:entrance_hall",
              to: "room:library",
              kind: "passage",
              note: "main door",
            },
          ],
        },
        floors: [{ id: "default", title: "Ground", image: "plans/ground.svg" }],
      }),
    };

    const result = validateAdventurePackage(withDesign);
    expect(result.valid).toBe(true);

    const pos = getDesignCanvasPosition(withDesign, "room:library");
    expect(pos?.x).toBeCloseTo(0.5 * DESIGN_CANVAS_WIDTH);
    expect(pos?.y).toBeCloseTo(0.25 * DESIGN_CANVAS_HEIGHT);
    expect(pos?.floor).toBe("default");
  });

  it("keeps layout nodes when entity ids contain spaces", () => {
    const base = parseAdventurePackage(towerYaml);
    const withDesign: AdventurePackage = {
      ...base,
      rooms: [
        ...base.rooms,
        { id: "gym", title: "Gym", description: "", objects: ["larpsafe kard"] },
      ],
      objects: [...base.objects, { id: "larpsafe kard", title: "larpsafe_kard", description: "" }],
      design: normalizeDesignDocument({
        layout: {
          version: 1,
          nodes: {
            "object:larpsafe kard": { x: 0.35, y: 0.42 },
          },
        },
      }),
    };
    expect(withDesign.design?.layout?.nodes?.["object:larpsafe kard"]?.x).toBeCloseTo(0.35);
    const pos = getDesignCanvasPosition(withDesign, "object:larpsafe kard");
    expect(pos?.x).toBeCloseTo(0.35 * DESIGN_CANVAS_WIDTH);
    expect(pos?.y).toBeCloseTo(0.42 * DESIGN_CANVAS_HEIGHT);
    const result = validateAdventurePackage(withDesign);
    expect(result.issues.some((i) => i.code === "INVALID_DESIGN")).toBe(false);
  });

  it("converts canvas center px to normalized layout coords", () => {
    const norm = canvasCenterToNormalized(DESIGN_CANVAS_WIDTH * 0.25, DESIGN_CANVAS_HEIGHT * 0.5);
    expect(norm.x).toBeCloseTo(0.25);
    expect(norm.y).toBeCloseTo(0.5);
    expect(canvasCenterToNormalized(2000, -10).x).toBe(1);
    expect(canvasCenterToNormalized(2000, -10).y).toBe(0);
    const nw = canvasCenterToNormalized(-40, -80, { clamp: false });
    expect(nw.x).toBeCloseTo(-40 / DESIGN_CANVAS_WIDTH);
    expect(nw.y).toBeCloseTo(-80 / DESIGN_CANVAS_HEIGHT);
  });

  it("rejects layout nodes for missing entities or out-of-range coordinates", () => {
    const pkg = parseAdventurePackage(towerYaml);
    const bad: AdventurePackage = {
      ...pkg,
      design: {
        layout: {
          nodes: {
            "room:missing_room": { x: 0.5, y: 0.5 },
            "room:entrance_hall": { x: 1.5, y: 0 },
          },
          links: [{ from: "room:entrance_hall", to: "room:missing_room", kind: "passage" }],
        },
      },
    };
    const result = validateAdventurePackage(bad);
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.code === "INVALID_DESIGN")).toBe(true);
  });

  it("does not change runtime validation for adventures without design", () => {
    const rt = new GameRuntime(parseAdventurePackage(towerYaml));
    expect(rt.enterEntryRoom().ok).toBe(true);
  });

  it("emits design map warnings without INVALID_DESIGN errors", () => {
    const base = parseAdventurePackage(towerYaml);
    const withDesign: AdventurePackage = {
      ...base,
      objects: [...base.objects, { id: "lonely_crate", title: "Lonely crate", description: "" }],
      design: {
        layout: {
          nodes: {
            "room:entrance_hall": { x: 0.5, y: 0.5 },
            "room:library": { x: 0.52, y: 0.51 },
          },
        },
      },
    };
    const issues = designValidationIssues(withDesign);
    expect(issues.every((i) => i.code !== "INVALID_DESIGN")).toBe(true);
    expect(issues.some((i) => i.severity === "warning" && i.code === "DESIGN_WARNING")).toBe(true);
    expect(
      issues.some((i) => i.message.includes("lonely_crate") && i.severity === "warning"),
    ).toBe(true);
    expect(issues.some((i) => i.message.includes("very close"))).toBe(true);
  });

  it("keeps package valid when design only adds overlap warnings", () => {
    const base = parseAdventurePackage(towerYaml);
    const withDesign: AdventurePackage = {
      ...base,
      design: {
        layout: {
          nodes: {
            "room:entrance_hall": { x: 0.25, y: 0.1 },
            "room:library": { x: 0.27, y: 0.11 },
          },
        },
      },
    };
    const result = validateAdventurePackage(withDesign);
    expect(result.valid).toBe(true);
    expect(result.issues.some((i) => i.severity === "warning")).toBe(true);
  });
});