import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import {
  addPassageLink,
  getPassageLinkById,
  patchPassageLink,
  removePassageLink,
} from "./designPassageLinks";
import { packageToYaml } from "./yaml-io";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("designPassageLinks", () => {
  it("adds a passage between two rooms and exports to YAML", () => {
    const base = parseAdventurePackage(towerYaml);
    const from = "room:entrance_hall";
    const to = "room:library";
    const created = addPassageLink(base, from, to);
    expect(created).not.toBeNull();
    const link = getPassageLinkById(created!.pkg, created!.linkId);
    expect(link?.from).toBe(from);
    expect(link?.to).toBe(to);
    const yaml = packageToYaml(created!.pkg);
    expect(yaml).toContain("links:");
    expect(yaml).toContain("kind: passage");
  });

  it("patches label and note then removes link", () => {
    const base = parseAdventurePackage(towerYaml);
    const created = addPassageLink(base, "room:entrance_hall", "room:grounds");
    expect(created).not.toBeNull();
    let pkg = patchPassageLink(created!.pkg, created!.linkId, {
      label: "path",
      note: "garden gate",
    });
    const link = getPassageLinkById(pkg, created!.linkId);
    expect(link?.label).toBe("path");
    expect(link?.note).toBe("garden gate");
    pkg = removePassageLink(pkg, created!.linkId);
    expect(getPassageLinkById(pkg, created!.linkId)).toBeNull();
  });
});