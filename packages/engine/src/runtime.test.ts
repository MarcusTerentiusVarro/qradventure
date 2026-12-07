import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { validateAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("POC adventure", () => {
  const pkg = parseAdventurePackage(pocYaml);
  validateAdventurePackage(pkg);

  it("blocks vault until key is obtained", () => {
    const rt = new GameRuntime(pkg);
    const enter = rt.enterRoom("entrance");
    expect(enter.ok).toBe(true);

    const blocked = rt.enterRoom("inner_vault");
    expect(blocked.ok).toBe(false);

    rt.interactObject("treasure_chest");
    const unlocked = rt.enterRoom("inner_vault");
    expect(unlocked.ok).toBe(true);
    expect(unlocked.view.score).toBeGreaterThan(0);
    expect(unlocked.view.inventory.some((i) => i.id === "bronze_key")).toBe(true);
  });

  it("resolves QR mapping codes", () => {
    const rt = new GameRuntime(pkg);
    const result = rt.handleQrPayload("POC-ENTRANCE");
    expect(result.ok).toBe(true);
    expect(result.view.room_id).toBe("entrance");
  });
});