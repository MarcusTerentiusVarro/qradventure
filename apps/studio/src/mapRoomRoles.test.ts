import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import { buildAdventureGraph } from "./adventureGraph";
import { buildFlowNodes } from "./mapFlow";
import { roomMapRoles } from "./mapRoomRoles";

const komtYaml = readFileSync(
  join(import.meta.dirname, "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("mapRoomRoles", () => {
  it("KOMT aula is both entry and hospital without overwriting", () => {
    const pkg = parseAdventurePackage(komtYaml);
    expect(roomMapRoles(pkg, "aula")).toEqual({ entry: true, hospital: true });
    const nodes = buildFlowNodes(buildAdventureGraph(pkg), pkg);
    const aula = nodes.find((n) => n.id === "room:aula");
    expect(aula?.data.roomEntry).toBe(true);
    expect(aula?.data.roomHospital).toBe(true);
  });

  it("room nodes use smaller diameter", () => {
    const pkg = parseAdventurePackage(komtYaml);
    const room = buildFlowNodes(buildAdventureGraph(pkg), pkg).find((n) => n.id === "room:aula");
    expect(room?.data.size).toBe(62);
  });
});