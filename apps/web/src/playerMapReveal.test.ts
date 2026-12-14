import { describe, expect, it } from "vitest";
import { hashUnit } from "./playerMapReveal";

describe("playerMapReveal", () => {
  it("hashUnit is stable per room and index", () => {
    expect(hashUnit("aula", 3)).toBe(hashUnit("aula", 3));
    expect(hashUnit("aula", 3)).not.toBe(hashUnit("bufe", 3));
  });
});