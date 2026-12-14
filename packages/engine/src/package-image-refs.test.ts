import { describe, expect, it } from "vitest";
import { collectPackageImageRefs } from "./package-image-refs.js";
import { parseAdventurePackage } from "./parse.js";

describe("collectPackageImageRefs", () => {
  it("includes design floor plan paths and entity images", () => {
    const pkg = parseAdventurePackage(`
adventure: { id: t, version: 1, title: T, language: en }
rooms: [{ id: hall, title: Hall, image: hall.jpg }]
objects: []
monsters: []
items: []
flags: []
variables: []
design:
  layout: { version: 1, nodes: {} }
  floors: [{ id: default, title: Ground, image: plans/ground.png, width: 100, height: 80 }]
`);
    const refs = collectPackageImageRefs(pkg);
    expect(refs).toContain("plans/ground.png");
    expect(refs).toContain("hall.jpg");
  });
});