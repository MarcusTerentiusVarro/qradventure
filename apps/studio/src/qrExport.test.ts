import { describe, expect, it } from "vitest";
import {
  collectGameplayQrTagsFromPackage,
  collectQrTagsFromPackage,
  qrTagFileName,
} from "./qrExport";

describe("qrExport", () => {
  it("sanitizes file names from tags", () => {
    expect(qrTagFileName("POC-GATE")).toBe("POC-GATE");
    expect(qrTagFileName('bad<>name')).toBe("bad__name");
  });

  it("omits adventure install mappings from gameplay export", () => {
    const entries = collectGameplayQrTagsFromPackage([
      { id: "install", code: "ADV-INSTALL", target: { type: "adventure", id: "x" } },
      { id: "room", code: "ROOM-1", target: { type: "room", id: "hall" } },
    ]);
    expect(entries).toEqual([{ payload: "ROOM-1", tag: "ROOM-1" }]);
  });

  it("collects unique coded mappings", () => {
    const entries = collectQrTagsFromPackage([
      { code: "A" },
      { code: "B" },
      { code: "A" },
      { code: "" },
    ]);
    expect(entries).toEqual([
      { payload: "A", tag: "A" },
      { payload: "B", tag: "B" },
    ]);
  });
});