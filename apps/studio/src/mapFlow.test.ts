import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import { patchDesignNode } from "./designPatch";
import { buildFlowEdges, buildFlowNodes } from "./mapFlow";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("map flow positions", () => {
  it("round-trips saved layout center through buildFlowNodes", () => {
    const base = parseAdventurePackage(towerYaml);
    const roomNodeId = "room:entrance_hall";
    const norm = { x: 0.22, y: 0.18 };
    const pkg = patchDesignNode(base, roomNodeId, norm);
    const graph = buildAdventureGraph(pkg);
    const graphNode = graph.nodes.find((n) => n.id === roomNodeId);
    expect(graphNode).toBeDefined();

    const flowNode = buildFlowNodes(graph, pkg).find((n) => n.id === roomNodeId);
    expect(flowNode).toBeDefined();
    expect(flowNode!.position.x).toBeCloseTo(graphNode!.x, 5);
    expect(flowNode!.position.y).toBeCloseTo(graphNode!.y, 5);
  });

  it("builds gameplay edges for object–room links", () => {
    const pkg = parseAdventurePackage(towerYaml);
    const graph = buildAdventureGraph(pkg);
    const edges = buildFlowEdges(graph, "all");
    const nodes = buildFlowNodes(graph, pkg);
    const nodeIds = new Set(nodes.map((n) => n.id));
    const linked = edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target));
    expect(linked.length).toBeGreaterThan(0);
    expect(linked.some((e) => e.data?.kind === "contains")).toBe(true);
  });
});