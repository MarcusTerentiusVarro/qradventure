import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { createQrMappingForTarget, suggestQrPayload } from "./qrAutoMapping";
import { entityHasQrMapping } from "./qrCoverage";

describe("qrAutoMapping", () => {
  it("suggests adventure-prefixed scan codes", () => {
    const pkg = createBlankAdventure();
    expect(suggestQrPayload(pkg, "entrance_hall")).toBe("MYAD-ENTRANCE-HALL");
  });

  it("creates room mapping when missing", () => {
    const pkg = createBlankAdventure();
    const withExtra = {
      ...pkg,
      rooms: [...pkg.rooms, { id: "hall", title: "Hall", description: "" }],
    };
    const result = createQrMappingForTarget(withExtra, "room", "hall");
    expect(result).not.toBeNull();
    expect(entityHasQrMapping(result!.pkg, "room", "hall")).toBe(true);
    expect(result!.mapping.target).toEqual({ type: "room", id: "hall" });
    expect(result!.mapping.code).toContain("HALL");
  });

  it("returns null when mapping already exists", () => {
    const pkg = createBlankAdventure();
    const first = createQrMappingForTarget(pkg, "room", "start");
    expect(first).toBeNull();
  });
});