import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { objectInteractionGateOpen } from "./object-gate.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const komtYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("KOMT Joachim stays defeated", () => {
  const pkg = parseAdventurePackage(komtYaml);
  assertValidAdventurePackage(pkg);
  const kavegep = pkg.objects.find((o) => o.id === "kavegep")!;

  it("allows kávégép after Joachim is defeated", () => {
    const state = createInitialState();
    state.player_state.current_room = "bufe";
    state.world_state.flags.new_monster_2_here = true;
    state.world_state.flags.new_monster_2_defeated = true;
    state.world_state.flags.new_monster_2_here = false;
    state.world_state.inventory = ["kapszula"];

    expect(objectInteractionGateOpen(pkg, state, kavegep)).toBe(true);

    const rt = new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "komt",
      adventure_version: pkg.adventure.version,
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
    const scan = rt.handleQrPayload("MYAD-KAVEGEP");
    expect(scan.ok).toBe(true);
    expect(scan.view.inventory.some((i) => i.id === "kave")).toBe(true);
  });
});