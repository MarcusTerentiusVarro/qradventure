import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { resolveRoomDescription } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("room description_variants", () => {
  const pkg = parseAdventurePackage(pocYaml);
  assertValidAdventurePackage(pkg);
  const entrance = pkg.rooms.find((r) => r.id === "entrance")!;

  it("updates courtyard text when the player has the key", () => {
    const state = createInitialState();
    expect(resolveRoomDescription(pkg, state, entrance)).toMatch(/barred gate/i);
    state.world_state.inventory.push("bronze_key");
    expect(resolveRoomDescription(pkg, state, entrance)).toMatch(/hold the bronze key/i);
  });

  it("shows gate denial before the key exists", () => {
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    const slot = rt.toSaveSlot();
    slot.state.world_state.flags.krampus_gone = true;
    const play = new GameRuntime(pkg, slot);
    play.enterRoom("entrance");
    const blocked = play.enterRoom("inner_vault");
    expect(blocked.ok).toBe(false);
    expect(blocked.view.status_message).toBe("");
    expect(blocked.view.room_description).toMatch(/cannot enter/i);
  });
});