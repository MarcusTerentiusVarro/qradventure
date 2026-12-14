import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAdventurePackage } from "./parse.js";
import { resolveQrPayload } from "./qr.js";
import { assertValidAdventurePackage } from "./validate.js";

const pocYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/poc/adventure.yaml"),
  "utf8",
);

describe("resolveQrPayload", () => {
  const pkg = parseAdventurePackage(pocYaml);
  assertValidAdventurePackage(pkg);

  it("resolves adventure install code", () => {
    expect(resolveQrPayload(pkg, "POC-INSTALL")).toEqual({
      type: "adventure",
      id: "poc_gate",
    });
  });
});