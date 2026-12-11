import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { collectTimerUsage } from "./timerUsage";

const blackTowerYaml = readFileSync(
  join(
    dirname(fileURLToPath(import.meta.url)),
    "../../../adventures/black_tower/adventure.yaml",
  ),
  "utf8",
);

describe("collectTimerUsage", () => {
  it("finds linger, events, and description variants for gate_seal", () => {
    const pkg = parseAdventurePackage(blackTowerYaml);
    const usage = collectTimerUsage(pkg, "gate_seal");
    expect(usage.eventActions.some((a) => a.actionType === "start_timer")).toBe(true);
    expect(usage.conditions.some((c) => c.conditionId === "seal_settling")).toBe(true);
    expect(usage.descriptionVariants.some((v) => v.roomTitle.includes("Toronyudvar"))).toBe(
      true,
    );
  });

  it("links shade_linger to tower grounds random encounter", () => {
    const pkg = parseAdventurePackage(blackTowerYaml);
    const usage = collectTimerUsage(pkg, "shade_linger");
    expect(usage.lingerRooms.some((r) => r.title.includes("Toronyudvar"))).toBe(true);
  });
});