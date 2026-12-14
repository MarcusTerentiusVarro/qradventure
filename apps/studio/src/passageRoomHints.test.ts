import { describe, expect, it } from "vitest";
import {
  applyPassageHintToRoom,
  buildPassageHintSentence,
  formatPassageDestinationList,
  stripPassageHintFromDescription,
} from "./passageRoomHints";
import { addPassageLink, removePassageLink } from "./designPassageLinks";
import { createBlankAdventure } from "./blankAdventure";

describe("passageRoomHints", () => {
  it("formats destination lists with Oxford comma", () => {
    expect(formatPassageDestinationList(["A"])).toBe("A");
    expect(formatPassageDestinationList(["A", "B"])).toBe("A or B");
    expect(formatPassageDestinationList(["A", "B", "C"])).toBe("A, B, or C");
    expect(buildPassageHintSentence(["Library", "Crypt"])).toBe(
      "You can go to Library or Crypt from here.",
    );
  });

  it("strips a prior auto hint before re-applying", () => {
    const desc = "Main hall.\n\nYou can go to Old room from here.";
    expect(stripPassageHintFromDescription(desc)).toBe("Main hall.");
  });

  it("appends hint when a passage is added", () => {
    let pkg = createBlankAdventure();
    pkg = {
      ...pkg,
      rooms: [
        { id: "hall", title: "Entrance Hall", description: "Stone floor.", objects: [] },
        { id: "library", title: "Library", description: "Dusty shelves.", objects: [] },
      ],
      design: { layout: { version: 1, nodes: {} } },
    };
    const created = addPassageLink(pkg, "room:hall", "room:library");
    expect(created).not.toBeNull();
    const hall = created!.pkg.rooms.find((r) => r.id === "hall");
    expect(hall?.description).toBe(
      "Stone floor.\n\nYou can go to Library from here.",
    );
  });

  it("removes hint when the last outgoing passage is deleted", () => {
    let pkg = createBlankAdventure();
    pkg = {
      ...pkg,
      rooms: [
        { id: "a", title: "A", description: "Start.", objects: [] },
        { id: "b", title: "B", description: "End.", objects: [] },
      ],
      design: { layout: { version: 1, nodes: {} } },
    };
    const created = addPassageLink(pkg, "room:a", "room:b");
    const removed = removePassageLink(created!.pkg, created!.linkId);
    const roomA = removed.rooms.find((r) => r.id === "a");
    expect(roomA?.description).toBe("Start.");
  });

  it("applyPassageHintToRoom leaves custom description when no passages", () => {
    const pkg = createBlankAdventure();
    const custom = "Only my words.";
    const next = applyPassageHintToRoom(
      {
        ...pkg,
        rooms: [{ id: "x", title: "X", description: custom, objects: [] }],
      },
      "x",
    );
    expect(next.rooms[0]!.description).toBe(custom);
  });
});