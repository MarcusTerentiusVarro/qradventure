import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { ensureHospitalSupport } from "./hospitalSetup";

describe("ensureHospitalSupport", () => {
  it("adds hospital_recovery and player_death when marking a hospital room", () => {
    const base = createBlankAdventure();
    const wardId = base.rooms[0]!.id;
    const pkg = ensureHospitalSupport(
      {
        ...base,
        events: base.events.filter((e) => e.id !== "player_death"),
        adventure: {
          ...base.adventure,
          death_recovery_event: undefined,
          hospital_recovery_event: undefined,
          hospital_room: undefined,
        },
      },
      wardId,
    );
    expect(pkg.adventure.hospital_room).toBe(wardId);
    expect(pkg.adventure.hospital_recovery_event).toBe("hospital_recovery");
    expect(pkg.events.some((e) => e.id === "hospital_recovery")).toBe(true);
    expect(pkg.events.some((e) => e.id === "player_death")).toBe(true);
    expect(pkg.events.some((e) => e.id === "infirmary_rest")).toBe(true);
    expect(pkg.rooms.find((r) => r.id === wardId)?.entry_events).toContain("infirmary_rest");
  });
});