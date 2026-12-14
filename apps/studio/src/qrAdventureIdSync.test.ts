import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { syncAdventureQrTargets } from "./qrAdventureIdSync";

describe("syncAdventureQrTargets", () => {
  it("updates adventure-type QR target when internal id changes", () => {
    const pkgWithInstall = {
      ...createBlankAdventure(),
      qr_mappings: [
        ...createBlankAdventure().qr_mappings,
        {
          id: "legacy_install",
          code: "ADV-INSTALL",
          target: { type: "adventure" as const, id: "my_adventure" },
        },
      ],
    };
    const pkg = syncAdventureQrTargets(
      { ...pkgWithInstall, adventure: { ...pkgWithInstall.adventure, id: "castle_quest" } },
      "castle_quest",
    );
    const install = pkg.qr_mappings.find((m) => m.id === "legacy_install");
    expect(install?.target).toEqual({ type: "adventure", id: "castle_quest" });
  });
});