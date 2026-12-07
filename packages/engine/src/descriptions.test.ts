import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { resolveObjectDescription } from "./runtime.js";
import { validateAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("object description_variants", () => {
  const pkg = parseAdventurePackage(pocYaml);
  validateAdventurePackage(pkg);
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

  it("updates in the game view after opening the chest", () => {
    const rt = new GameRuntime(pkg);
    rt.enterRoom("entrance");
    const before = rt.buildView().objects.find((o) => o.id === "treasure_chest");
    expect(before?.description).toMatch(/latch/i);

    rt.interactObject("treasure_chest");
    const after = rt.buildView().objects.find((o) => o.id === "treasure_chest");
    expect(after?.description).toMatch(/stands open/i);
  });
});