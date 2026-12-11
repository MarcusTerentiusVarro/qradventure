import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { resolveObjectDescription } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("object description_variants", () => {
  const pkg = parseAdventurePackage(pocYaml);
  assertValidAdventurePackage(pkg);
  const chest = pkg.objects.find((o) => o.id === "treasure_chest")!;

  it("uses default text before the key is found", () => {
    const state = createInitialState();
    expect(resolveObjectDescription(pkg, state, chest)).toMatch(/simple latch/i);
  });

  it("uses variant text when the player has the key", () => {
    const state = createInitialState();
    state.world_state.inventory.push("bronze_key");
    expect(resolveObjectDescription(pkg, state, chest)).toMatch(/stands open/i);
  });

  it("hides object text in room scene until scan", () => {
    const rt = new GameRuntime(pkg);
    rt.enterRoom("entrance");
    const roomView = rt.buildView();
    expect(roomView.scene).toBe("room");
    expect(roomView.focused_object).toBeNull();
    expect(roomView.dev_room_objects.map((o) => o.title)).toContain("Weathered Chest");

    const first = rt.examineObject("treasure_chest");
    expect(first.view.scene).toBe("object");
    expect(first.view.focused_object?.description).toMatch(/latch/i);
    expect(first.view.inventory.some((i) => i.id === "bronze_key")).toBe(true);
    expect(first.view.dev_room_objects.map((o) => o.title)).toContain("Weathered Chest");

    rt.examineObject("treasure_chest");
    expect(rt.buildView().focused_object?.description).toMatch(/stands open/i);
  });
});