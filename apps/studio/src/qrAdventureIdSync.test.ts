import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { syncAdventureQrTargets } from "./qrAdventureIdSync";

describe("syncAdventureQrTargets", () => {
  it("updates adventure-type QR target when internal id changes", () => {
    const pkg = syncAdventureQrTargets(
      { ...createBlankAdventure(), adventure: { ...createBlankAdventure().adventure, id: "castle_quest" } },
      "castle_quest",
    );
    const install = pkg.qr_mappings.find((m) => m.id === "install_qr");
    expect(install?.target).toEqual({ type: "adventure", id: "castle_quest" });
  });
});