import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";

const komtYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("KOMT kavegep", () => {
  const pkg = parseAdventurePackage(komtYaml);
  const kavegep = pkg.objects.find((o) => o.id === "kavegep")!;
  const machineCode =
    pkg.qr_mappings.find((m) => (m.target as { id?: string }).id === "kavegep")?.code ?? "MYAD-KAVEGEP";

  function rtInBufe(...inventory: string[]) {
    const state = createInitialState();
    state.player_state.current_room = "bufe";
    state.world_state.inventory = [...inventory];
    return new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: pkg.adventure.id,
      adventure_version: pkg.adventure.version,
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
  }

  it("matches author flow for capsule / no capsule / coffee only", () => {
    expect(kavegep.required_condition).toBe("van_kapszula");

    const empty = rtInBufe();
    const emptyScan = empty.handleQrPayload(machineCode);
    expect(emptyScan.view.focused_object?.description).toMatch(/nem csinál semmit/);
    expect(emptyScan.view.inventory.some((i) => i.id === "kave")).toBe(false);

    const brewed = rtInBufe("kapszula");
    const brewScan = brewed.handleQrPayload(machineCode);
    expect(brewScan.view.focused_object?.description).toMatch(/Fogod a kapszulát/);
    expect(brewScan.view.inventory.some((i) => i.id === "kave")).toBe(true);
    expect(brewScan.view.inventory.some((i) => i.id === "kapszula")).toBe(false);

    const coffeeOnly = rtInBufe("kave");
    const coffeeScan = coffeeOnly.handleQrPayload(machineCode);
    expect(coffeeScan.view.focused_object?.description).toMatch(/Már van kávéd/);
  });
});