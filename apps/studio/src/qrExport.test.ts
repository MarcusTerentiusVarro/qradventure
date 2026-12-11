import { describe, expect, it } from "vitest";
import { collectQrTagsFromPackage, qrTagFileName } from "./qrExport";

describe("qrExport", () => {
  it("sanitizes file names from tags", () => {
    expect(qrTagFileName("POC-GATE")).toBe("POC-GATE");
    expect(qrTagFileName('bad<>name')).toBe("bad__name");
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