/** Trim ends; empty → undefined (optional YAML fields). */
export function optionalTextOnBlur(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

/** Trim leading/trailing whitespace; keeps internal newlines. */
export function requiredTextOnBlur(value: string): string {
  return value.trim();
}

/** Trim each answer line; drop blank lines (puzzle solutions). */
export function puzzleSolutionsOnBlur(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export type TextCommitMode = "none" | "required" | "optional";

export function commitTextValue(
  value: string,
  mode: TextCommitMode,
): string | undefined {
  if (mode === "none") {
    return value;
  }
  if (mode === "optional") {
    return optionalTextOnBlur(value);
  }
  return requiredTextOnBlur(value);
}