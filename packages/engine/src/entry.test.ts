import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("enterEntryRoom", () => {
  it("opens the configured entry room", () => {
    const pkg = parseAdventurePackage(pocYaml);
    assertValidAdventurePackage(pkg);
    const rt = new GameRuntime(pkg);
    const result = rt.enterEntryRoom();
    expect(result.ok).toBe(true);
    expect(result.view.scene).toBe("room");
    expect(result.view.room_id).toBe("castle_gate");
    expect(result.view.room_title).toBe("Castle Gate");
  });
});