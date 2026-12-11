import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DESIGN_CANVAS_HEIGHT, DESIGN_CANVAS_WIDTH, parseAdventurePackage } from "@qr-adventure/engine";
import { buildAdventureGraph } from "./adventureGraph";
import { NODE_HALF_W, NODE_PAD, nodesOverlap } from "./graphGeometry";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);
const blackTowerYaml = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../../../adventures/black_tower/adventure.yaml",
  ),
  "utf8",
);

function expectNoOverlappingNodes(
  nodes: { x: number; y: number; id: string; kind: string }[],
): void {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      expect(
        nodesOverlap(nodes[i], nodes[j]),
        `overlap ${nodes[i].id} and ${nodes[j].id}`,
      ).toBe(false);
    }
  }
}

describe("buildAdventureGraph", () => {
  it("links courtyard to chest and chest to key items", () => {
    const pkg = parseAdventurePackage(pocYaml);
    const graph = buildAdventureGraph(pkg);
    expect(graph.nodes.some((n) => n.kind === "room" && n.label.includes("Courtyard"))).toBe(
      true,
    );
    expect(
      graph.edges.some(
        (e) => e.kind === "contains" && e.to === "object:treasure_chest",
      ),
    ).toBe(true);
    expect(
      graph.edges.some(
        (e) => e.kind === "grants" && e.from === "object:treasure_chest",
      ),
    ).toBe(true);
    expectNoOverlappingNodes(graph.nodes);
  });

  it("lays out Black Tower without overlapping nodes", () => {
    const pkg = parseAdventurePackage(blackTowerYaml);
    const graph = buildAdventureGraph(pkg);
    const entry = graph.nodes.find((n) => n.id === "room:entrance_hall");
    expect(entry?.x).toBeCloseTo(DESIGN_CANVAS_WIDTH / 2, 0);
    expect(entry?.y).toBeCloseTo(DESIGN_CANVAS_HEIGHT / 2, 0);
    expect(graph.nodes.length).toBeGreaterThan(10);
    expect(graph.edges.filter((e) => e.kind === "contains").length).toBeGreaterThan(0);
    expectNoOverlappingNodes(graph.nodes);
    const library = graph.nodes.find((n) => n.kind === "room" && n.label.includes("könyvtár"));
    const crypt = graph.nodes.find((n) => n.kind === "room" && n.label.includes("kripta"));
    expect(library && crypt).toBeTruthy();
    const libraryItems = graph.nodes.filter(
      (n) => n.kind === "item" && n.x > (library?.x ?? 0) && n.x < (crypt?.x ?? 0),
    );
    expect(libraryItems.length).toBeGreaterThan(0);
    for (const item of libraryItems) {
      expect(item.x).toBeLessThan((crypt?.x ?? 0) - NODE_HALF_W - NODE_PAD);
    }
    const book = graph.nodes.find((n) => n.id === "object:ancient_book");
    const bookSword = graph.nodes.find((n) => n.id === "object:iron_sword");
    const bronzeKey = graph.nodes.find((n) => n.id === "item:bronze_key");
    const swordItem = graph.nodes.find((n) => n.id === "item:iron_sword");
    expect(book && bronzeKey && bookSword && swordItem).toBeTruthy();
    expect(bronzeKey?.y).toBe(book?.y);
    expect(swordItem?.y).toBe(bookSword?.y);
    expect(Math.abs((bronzeKey?.y ?? 0) - (swordItem?.y ?? 0))).toBeGreaterThan(40);
    expect(graph.nodes.some((n) => n.id === "monster:tower_shade")).toBe(true);
    expect(graph.nodes.some((n) => n.id === "monster:orc_guard")).toBe(true);
    expect(
      graph.edges.some(
        (e) => e.kind === "random" && e.to === "monster:tower_shade",
      ),
    ).toBe(true);
    expect(
      graph.edges.some((e) => e.kind === "blocks" && e.to === "monster:orc_guard"),
    ).toBe(true);
  });
});