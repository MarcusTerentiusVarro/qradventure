import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canvasCenterToNormalized, parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("design layout merge", () => {
  it("applies saved normalized positions to graph nodes", () => {
    const base = parseAdventurePackage(towerYaml);
    const pkg = {
      ...base,
      design: {
        layout: {
          nodes: {
            "room:entrance_hall": { x: 0.25, y: 0.1 },
          },
        },
      },
    };
    const graph = buildAdventureGraph(pkg);
    const hall = graph.nodes.find((n) => n.id === "room:entrance_hall");
    expect(hall?.x).toBe(300);
    expect(hall?.y).toBe(80);
  });

  it("includes passage edges from design.layout.links", () => {
    const base = parseAdventurePackage(towerYaml);
    const pkg = {
      ...base,
      design: {
        layout: {
          links: [
            {
              from: "room:entrance_hall",
              to: "room:grounds",
              kind: "passage" as const,
              note: "path",
            },
          ],
        },
      },
    };
    const graph = buildAdventureGraph(pkg);
    expect(
      graph.edges.some((e) => e.kind === "passage" && e.from === "room:entrance_hall"),
    ).toBe(true);
  });

  it("round-trips canvas coords through normalized layout", () => {
    const norm = canvasCenterToNormalized(480, 240);
    expect(norm.x).toBeCloseTo(0.4);
    expect(norm.y).toBeCloseTo(0.3);
  });
});