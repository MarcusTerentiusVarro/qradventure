import { describe, expect, it } from "vitest";
import { optionalTextOnBlur, puzzleSolutionsOnBlur, requiredTextOnBlur } from "./textFieldCommit";

describe("textFieldCommit", () => {
  it("optionalTextOnBlur trims ends and drops empty", () => {
    expect(optionalTextOnBlur("  hi  ")).toBe("hi");
    expect(optionalTextOnBlur("line1\nline2  ")).toBe("line1\nline2");
    expect(optionalTextOnBlur("   ")).toBeUndefined();
  });

  it("requiredTextOnBlur keeps internal newlines", () => {
    expect(requiredTextOnBlur("  a\nb  ")).toBe("a\nb");
  });

  it("puzzleSolutionsOnBlur normalizes lines on blur only", () => {
    expect(puzzleSolutionsOnBlur("  foo  \n\n bar ")).toEqual(["foo", "bar"]);
  });
});