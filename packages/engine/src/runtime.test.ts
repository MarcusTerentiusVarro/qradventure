import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const repoAdventures = join(dirname(fileURLToPath(import.meta.url)), "../../../adventures");

const pocYaml = readFileSync(join(repoAdventures, "poc/adventure.yaml"), "utf8");

const komtYaml = readFileSync(join(repoAdventures, "komt/komt.yaml"), "utf8");

describe("POC adventure", () => {
  const pkg = parseAdventurePackage(pocYaml);
  assertValidAdventurePackage(pkg);

  it("blocks sanctum until key and settled dust", () => {
    const rt = new GameRuntime(pkg);
    expect(rt.enterEntryRoom().view.room_id).toBe("castle_gate");
    const intoYard = rt.toSaveSlot();
    intoYard.state.world_state.flags.krampus_gone = true;
    const rtYard = new GameRuntime(pkg, intoYard);
    const enter = rtYard.enterRoom("entrance");
    expect(enter.ok).toBe(true);

    const blocked = rtYard.enterRoom("inner_vault");
    expect(blocked.ok).toBe(false);

    const chest = rtYard.examineObject("treasure_chest");
    expect(chest.ok).toBe(true);
    expect(chest.view.inventory.some((i) => i.id === "bronze_key")).toBe(true);

    const dustBlocks = rtYard.enterRoom("inner_vault");
    expect(dustBlocks.ok).toBe(false);
    expect(dustBlocks.view.status_message).toBe("");
    expect(dustBlocks.view.room_description).toMatch(/settling dust|cannot enter/i);

    const slot = rtYard.toSaveSlot();
    slot.state.world_state.timers.vault_settle = {
      state: "active",
      expires_at: new Date(Date.now() - 1000).toISOString(),
    };
    const rtSettled = new GameRuntime(pkg, slot);
    const atSanctumGate = rtSettled.enterRoom("inner_vault");
    expect(atSanctumGate.ok).toBe(true);
    expect(atSanctumGate.view.scene).toBe("encounter");
    expect(atSanctumGate.view.pending_encounter?.monster_title).toMatch(/blob/i);

    const unlocked = rtSettled.confirmEncounterFight();
    expect(unlocked.ok).toBe(true);
    expect(unlocked.view.room_id).toBe("inner_vault");
    expect(unlocked.view.score).toBe(12);
    expect(unlocked.view.is_complete).toBe(false);
    expect(unlocked.view.room_description).toMatch(/dead blob/i);

    rtSettled.examineObject("sealed_reliquary");
    const done = rtSettled.buildView();
    expect(done.is_complete).toBe(true);
    expect(done.score).toBe(37);
    expect(done.end_message).toMatch(/complete/i);
  });

  it("resolves QR mapping codes", () => {
    const rt = new GameRuntime(pkg);
    const result = rt.handleQrPayload("POC-ENTRANCE");
    expect(result.ok).toBe(true);
    expect(result.view.room_id).toBe("entrance");
  });
});

describe("KOMT muhely", () => {
  const pkg = parseAdventurePackage(komtYaml);
  assertValidAdventurePackage(pkg);

  it("enters without coffee (base description) and completes only with coffee", () => {
    const rt = new GameRuntime(pkg);
    const noCoffee = rt.enterRoom("muhely");
    expect(noCoffee.ok).toBe(true);
    expect(noCoffee.view.room_description).toMatch(/Addig nincs értelme/);
    expect(noCoffee.view.is_complete).toBe(false);

    const slot = rt.toSaveSlot();
    slot.state.world_state.inventory.push("kave");
    const rtCoffee = new GameRuntime(pkg, slot);
    const withCoffee = rtCoffee.enterRoom("muhely");
    expect(withCoffee.ok).toBe(true);
    expect(withCoffee.view.room_description).toMatch(/Van kávéd/);
    expect(withCoffee.view.is_complete).toBe(true);
  });
});