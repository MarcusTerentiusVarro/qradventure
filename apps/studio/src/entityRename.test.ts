import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDesignLayoutNode, parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { addPassageLink } from "./designPassageLinks";
import { patchDesignNode } from "./designPatch";
import { addObjectOnMap } from "./mapEntityMutations";
import { renameEntityIdInPackage } from "./entityRename";
import { buildAdventureGraph } from "./adventureGraph";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("renameEntityIdInPackage", () => {
  it("moves layout node and keeps passage edges on room rename", () => {
    const base = parseAdventurePackage(towerYaml);
    let pkg = patchDesignNode(base, "room:entrance_hall", { x: 0.3, y: 0.4 });
    pkg = patchDesignNode(pkg, "room:library", { x: 0.7, y: 0.4 });
    const linked = addPassageLink(pkg, "room:entrance_hall", "room:library");
    expect(linked).not.toBeNull();

    pkg = renameEntityIdInPackage(
      {
        ...linked!.pkg,
        rooms: linked!.pkg.rooms.map((r) =>
          r.id === "entrance_hall" ? { ...r, id: "main_hall" } : r,
        ),
      },
      "room",
      "entrance_hall",
      "main_hall",
    );

    expect(getDesignLayoutNode(pkg, "room:main_hall")?.x).toBeCloseTo(0.3, 2);
    expect(getDesignLayoutNode(pkg, "room:entrance_hall")).toBeNull();
    const graph = buildAdventureGraph(pkg);
    expect(
      graph.edges.some(
        (e) => e.kind === "passage" && e.from === "room:main_hall" && e.to === "room:library",
      ),
    ).toBe(true);
  });

  it("moves object layout when object id changes", () => {
    const base = parseAdventurePackage(towerYaml);
    const roomId = base.rooms[0]!.id;
    const placed = addObjectOnMap(base, roomId, { x: 200, y: 300 }, "Chest", undefined, {
      livePositions: {},
    });
    const objectId = placed!.objectId;
    const pkg = renameEntityIdInPackage(
      {
        ...placed!.pkg,
        objects: placed!.pkg.objects.map((o) =>
          o.id === objectId ? { ...o, id: "treasure_chest" } : o,
        ),
      },
      "object",
      objectId,
      "treasure_chest",
    );
    expect(getDesignLayoutNode(pkg, "object:treasure_chest")).toBeDefined();
    expect(getDesignLayoutNode(pkg, `object:${objectId}`)).toBeNull();
    expect(pkg.rooms.some((r) => (r.objects ?? []).includes("treasure_chest"))).toBe(true);
  });
});