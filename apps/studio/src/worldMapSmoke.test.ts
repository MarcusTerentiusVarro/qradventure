import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import { filterGraphByFloor, floorsEnabled } from "./designFloors";
import { buildFlowEdges, buildFlowNodes } from "./mapFlow";

const adventuresRoot = join(dirname(fileURLToPath(import.meta.url)), "../../../adventures");

const towerYaml = readFileSync(join(adventuresRoot, "black_tower/adventure.yaml"), "utf8");
const komtYaml = readFileSync(join(adventuresRoot, "komt/komt.yaml"), "utf8");

/** Smoke: world map graph + React Flow payload for a real adventure (D6). */
describe("world map smoke", () => {
  it("builds a non-empty Black Tower flow graph with edges", () => {
    const pkg = parseAdventurePackage(towerYaml);
    const graph = buildAdventureGraph(pkg);
    expect(graph.nodes.length).toBeGreaterThan(10);
    expect(graph.edges.length).toBeGreaterThan(5);

    const flowNodes = buildFlowNodes(graph, pkg);
    const flowEdges = buildFlowEdges(graph, "all");
    expect(flowNodes.length).toBe(graph.nodes.length);
    expect(flowEdges.length).toBeGreaterThan(0);
    expect(flowNodes.every((n) => (n.width ?? 0) > 0 && (n.height ?? 0) > 0)).toBe(true);
    expect(
      flowEdges.every((e) => flowNodes.some((n) => n.id === e.source) && flowNodes.some((n) => n.id === e.target)),
    ).toBe(true);
  });

  it("KOMT default floor keeps map nodes when extra floors exist", () => {
    const pkg = parseAdventurePackage(komtYaml);
    expect(floorsEnabled(pkg)).toBe(true);
    const graph = buildAdventureGraph(pkg);
    const defaultFloor = filterGraphByFloor(pkg, graph, "default");
    expect(defaultFloor.nodes.length).toBeGreaterThan(5);
    const flowNodes = buildFlowNodes(defaultFloor, pkg);
    expect(flowNodes.length).toBe(defaultFloor.nodes.length);
    expect(filterGraphByFloor(pkg, graph, "floor_2").nodes.length).toBe(0);
  });
});