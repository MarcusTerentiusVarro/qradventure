import { describe, expect, it } from "vitest";
import { normalizePlayerAppEntryUrl } from "./playerAppEntryUrl";

describe("normalizePlayerAppEntryUrl", () => {
  it("accepts https URLs and adds scheme when missing", () => {
    expect(normalizePlayerAppEntryUrl("https://play.example/")).toBe("https://play.example/");
    expect(normalizePlayerAppEntryUrl("play.example")).toBe("https://play.example/");
  });

  it("rejects invalid input", () => {
    expect(normalizePlayerAppEntryUrl("")).toBeNull();
    expect(normalizePlayerAppEntryUrl("   ")).toBeNull();
  });
});