import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { uniqueEntityId } from "./slugId";

describe("slugId", () => {
  it("avoids id collisions across package entities", () => {
    const pkg = createBlankAdventure();
    const first = uniqueEntityId(pkg, "new_place");
    expect(first).toBe("new_place");
    const withRoom = {
      ...pkg,
      rooms: [...pkg.rooms, { id: first, title: "x", description: "" }],
    };
    expect(uniqueEntityId(withRoom, "new_place")).toBe("new_place_2");
  });
});