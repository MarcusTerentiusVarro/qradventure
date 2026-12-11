import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("The Black Tower (reference adventure)", () => {
  const pkg = parseAdventurePackage(towerYaml);

  it("validates as a package", () => {
    assertValidAdventurePackage(pkg);
    expect(pkg.adventure.id).toBe("black_tower");
  });

  it("plays through crypt to completion with simulated QR", () => {
    assertValidAdventurePackage(pkg);
    const rt = new GameRuntime(pkg);
    expect(rt.enterEntryRoom().view.room_id).toBe("entrance_hall");

    let slot = rt.toSaveSlot();
    slot.state.world_state.flags.shade_gone = true;
    const play = new GameRuntime(pkg, slot);

    expect(play.enterRoom("grounds").ok).toBe(true);
    expect(play.enterRoom("library").ok).toBe(true);
    expect(play.examineObject("ancient_book").ok).toBe(true);
    expect(play.buildView().inventory.some((i) => i.id === "bronze_key")).toBe(true);
    expect(play.examineObject("iron_sword").ok).toBe(true);
    expect(play.buildView().inventory.some((i) => i.id === "iron_sword")).toBe(true);

    const blocked = play.enterRoom("crypt");
    expect(blocked.ok).toBe(false);
    expect(blocked.view.room_description).toMatch(/még nem léphetsz|bronzkulcs|varázslat/i);

    const settled = play.toSaveSlot();
    settled.state.world_state.timers.gate_seal = {
      state: "active",
      expires_at: new Date(Date.now() - 500).toISOString(),
    };
    const rtCrypt = new GameRuntime(pkg, settled);
    rtCrypt.buildView();

    const crypt = rtCrypt.enterRoom("crypt");
    expect(crypt.ok).toBe(true);
    expect(crypt.view.scene).toBe("encounter");
    expect(crypt.view.pending_encounter?.monster_title).toMatch(/ork/i);

    const won = rtCrypt.confirmEncounterFight();
    expect(won.ok).toBe(true);
    expect(won.view.room_id).toBe("crypt");

    rtCrypt.examineObject("iron_crown");
    const done = rtCrypt.buildView();
    expect(done.is_complete).toBe(true);
    expect(done.score).toBe(39);
    expect(done.end_message).toMatch(/korona|crown/i);
  });
});