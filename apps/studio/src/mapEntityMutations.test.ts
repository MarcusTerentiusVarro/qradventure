import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDesignCanvasPosition, parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import {
  addItemOnMap,
  addObjectOnMap,
  addRoomOnMap,
  deleteMapEntity,
  deleteMapEntityPreservingLayout,
  removeEntityFromMapLayout,
} from "./mapEntityMutations";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("mapEntityMutations", () => {
  it("adds room with design layout node", () => {
    const base = parseAdventurePackage(towerYaml);
    const { pkg, roomId } = addRoomOnMap(base, { x: 400, y: 300 }, "Test Hall");
    expect(pkg.rooms.some((r) => r.id === roomId)).toBe(true);
    expect(pkg.design?.layout?.nodes?.[`room:${roomId}`]).toBeDefined();
  });

  it("stores distinct NW placements for two objects (no clamp-to-origin)", () => {
    const base = parseAdventurePackage(towerYaml);
    const roomId = base.rooms[0]!.id;
    const first = addObjectOnMap(
      base,
      roomId,
      { x: -30, y: -40 },
      "NW One",
      undefined,
      { livePositions: {} },
    );
    expect(first).not.toBeNull();
    const second = addObjectOnMap(
      first!.pkg,
      roomId,
      { x: 40, y: 20 },
      "NW Two",
      undefined,
      { livePositions: { [`object:${first!.objectId}`]: { x: -30, y: -40 } } },
    );
    expect(second).not.toBeNull();
    const firstPos = getDesignCanvasPosition(second!.pkg, `object:${first!.objectId}`);
    const secondPos = getDesignCanvasPosition(second!.pkg, `object:${second!.objectId}`);
    expect(firstPos?.x).toBeCloseTo(-30, 0);
    expect(firstPos?.y).toBeCloseTo(-40, 0);
    expect(secondPos?.x).toBeCloseTo(40, 0);
    expect(secondPos?.y).toBeCloseTo(20, 0);
  });

  it("preserves live canvas positions when adding an object", () => {
    const base = parseAdventurePackage(towerYaml);
    const { pkg: withSecondRoom, roomId: secondRoomId } = addRoomOnMap(
      base,
      { x: 400, y: 300 },
      "Annex",
    );
    const live = {
      "room:entrance_hall": { x: 500, y: 180 },
      [`room:${secondRoomId}`]: { x: 400, y: 300 },
    };
    const added = addObjectOnMap(
      withSecondRoom,
      secondRoomId,
      { x: 150, y: 420 },
      "Stable Chest",
      undefined,
      { livePositions: live },
    );
    expect(added).not.toBeNull();
    const hall = getDesignCanvasPosition(added!.pkg, "room:entrance_hall");
    expect(hall?.x).toBeCloseTo(500, 0);
    expect(hall?.y).toBeCloseTo(180, 0);
    const obj = getDesignCanvasPosition(added!.pkg, `object:${added!.objectId}`);
    expect(obj?.x).toBeCloseTo(150, 0);
    expect(obj?.y).toBeCloseTo(420, 0);
    const graph = buildAdventureGraph(added!.pkg);
    const roomNode = graph.nodes.find((n) => n.id === `room:${secondRoomId}`);
    const objectNode = graph.nodes.find((n) => n.id === `object:${added!.objectId}`);
    expect(roomNode?.x).toBeCloseTo(400, 0);
    expect(objectNode?.x).toBeCloseTo(150, 0);
  });

  it("adds object in room with grant stub for item flow", () => {
    const base = parseAdventurePackage(towerYaml);
    const roomId = base.rooms[0]!.id;
    const object = addObjectOnMap(base, roomId, { x: 200, y: 200 }, "Map Chest");
    expect(object).not.toBeNull();
    const obj = object!.pkg.objects.find((o) => o.id === object!.objectId);
    expect(obj).toBeDefined();
    expect(object!.pkg.rooms.find((r) => r.id === roomId)?.objects).toContain(object!.objectId);
  });

  it("adds item with interaction event stub on parent object", () => {
    const base = parseAdventurePackage(towerYaml);
    const objectId = base.objects[0]!.id;
    const result = addItemOnMap(base, objectId, { x: 250, y: 220 }, "Map Token");
    expect(result).not.toBeNull();
    const parent = result!.pkg.objects.find((o) => o.id === objectId);
    const eventId = parent?.interaction_events?.find((eid) =>
      result!.pkg.events.some(
        (e) =>
          e.id === eid &&
          e.actions.some(
            (a) => a.type === "add_item" && (a.parameters as { item?: string })?.item === result!.itemId,
          ),
      ),
    );
    expect(eventId).toBeDefined();
  });

  it("preserves other layout coords when deleting an item on the map", () => {
    const base = parseAdventurePackage(towerYaml);
    const roomId = base.rooms[0]!.id;
    const first = addObjectOnMap(
      base,
      roomId,
      { x: 120, y: 200 },
      "Chest A",
      undefined,
      { livePositions: {} },
    );
    expect(first).not.toBeNull();
    const second = addItemOnMap(
      first!.pkg,
      first!.objectId,
      { x: 280, y: 240 },
      "Key To Remove",
      undefined,
      { livePositions: { [`object:${first!.objectId}`]: { x: 120, y: 200 } } },
    );
    expect(second).not.toBeNull();
  const live = {
      [`object:${first!.objectId}`]: { x: 120, y: 200 },
      [`item:${second!.itemId}`]: { x: 280, y: 240 },
    };
    const deleted = deleteMapEntityPreservingLayout(
      second!.pkg,
      `item:${second!.itemId}`,
      live,
    );
    expect(deleted).not.toBeNull();
    expect(deleted!.items.some((i) => i.id === second!.itemId)).toBe(false);
    const chest = getDesignCanvasPosition(deleted!, `object:${first!.objectId}`);
    expect(chest?.x).toBeCloseTo(120, 0);
    expect(chest?.y).toBeCloseTo(200, 0);
  });

  it("remove from map keeps entity; delete removes entity", () => {
    const base = parseAdventurePackage(towerYaml);
    const { pkg, roomId, nodeId } = addRoomOnMap(base, { x: 100, y: 100 }, "Temp");
    const layoutOnly = removeEntityFromMapLayout(pkg, nodeId);
    expect(layoutOnly.rooms.some((r) => r.id === roomId)).toBe(true);
    expect(layoutOnly.design?.layout?.nodes?.[nodeId]).toBeUndefined();

    const deleted = deleteMapEntity(pkg, nodeId);
    expect(deleted?.rooms.some((r) => r.id === roomId)).toBe(false);
  });
});