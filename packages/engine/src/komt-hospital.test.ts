import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MAX_HP } from "./events.js";
import { GameRuntime } from "./runtime.js";
import { parseAdventurePackage } from "./parse.js";

const komtYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("KOMT hospital", () => {
  it("recovers via Aula QR after combat defeat (hospital_room === entry_room)", () => {
    const pkg = parseAdventurePackage(komtYaml);
    expect(pkg.adventure.hospital_room).toBe("aula");
    expect(pkg.adventure.entry_room).toBe("aula");

    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    const entered = rt.enterRoom("raktar");
    expect(entered.ok).toBe(true);

    const save = rt.toSaveSlot();
    save.state.player_state.current_room = "raktar";
    save.state.player_state.hp = 0;
    save.state.world_state.flags.needs_hospital = true;
    const hurt = new GameRuntime(pkg, save);
    expect(hurt.buildView().needs_hospital_recovery).toBe(true);

    const blocked = hurt.handleQrPayload("MYAD-RAKTAR");
    expect(blocked.ok).toBe(false);

    const recovered = hurt.handleQrPayload("MYAD-AULA");
    expect(recovered.ok).toBe(true);
    expect(recovered.view.needs_hospital_recovery).toBe(false);
    expect(recovered.view.room_id).toBe("aula");
    expect(recovered.view.hp).toBe(MAX_HP);
  });

  it("restores HP when scanning Aula while still alive (infirmary_rest)", () => {
    const pkg = parseAdventurePackage(komtYaml);
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    const worn = rt.toSaveSlot();
    worn.state.player_state.current_room = "raktar";
    worn.state.player_state.hp = 3;
    const hurt = new GameRuntime(pkg, worn);
    const visit = hurt.handleQrPayload("MYAD-AULA");
    expect(visit.ok).toBe(true);
    expect(visit.view.needs_hospital_recovery).toBe(false);
    expect(visit.view.hp).toBe(MAX_HP);
    expect(visit.view.room_id).toBe("aula");
  });
});