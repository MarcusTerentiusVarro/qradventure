import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import {
  DEFAULT_FLOOR_ID,
  addFloor,
  ensureDefaultFloor,
  filterGraphByFloor,
  floorsEnabled,
  layoutNodeFloor,
} from "./designFloors";
import { patchDesignNode } from "./designPatch";
import { packageToYaml } from "./yaml-io";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("designFloors", () => {
  it("ensureDefaultFloor adds floors block to exported YAML", () => {
    const base = parseAdventurePackage(towerYaml);
    const pkg = ensureDefaultFloor(base);
    expect(floorsEnabled(pkg)).toBe(true);
    expect(pkg.design?.floors?.[0]?.id).toBe(DEFAULT_FLOOR_ID);
    const yaml = packageToYaml(pkg);
    expect(yaml).toContain("floors:");
    expect(yaml).toContain("plans/ground.svg");
  });

  it("filters graph nodes by layout node floor", () => {
    const base = ensureDefaultFloor(parseAdventurePackage(towerYaml));
    const withUpper = addFloor(base, "Upper");
    const upperId = withUpper.design?.floors?.find((f) => f.id !== DEFAULT_FLOOR_ID)?.id;
    expect(upperId).toBeDefined();
    let pkg = patchDesignNode(
      withUpper,
      "room:entrance_hall",
      { x: 0.2, y: 0.2 },
      { floor: DEFAULT_FLOOR_ID },
    );
    pkg = patchDesignNode(pkg, "room:library", { x: 0.5, y: 0.5 }, { floor: upperId! });
    const graph = buildAdventureGraph(pkg);
    const defaultView = filterGraphByFloor(pkg, graph, DEFAULT_FLOOR_ID);
    expect(defaultView.nodes.some((n) => n.id === "room:entrance_hall")).toBe(true);
    expect(defaultView.nodes.some((n) => n.id === "room:library")).toBe(false);
    expect(layoutNodeFloor(pkg, "room:entrance_hall")).toBe(DEFAULT_FLOOR_ID);
  });
});