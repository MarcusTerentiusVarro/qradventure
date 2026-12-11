import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAdventurePackage } from "@qr-adventure/engine";
import { describe, expect, it } from "vitest";
import {
  clearDesignLayoutNodes,
  ensureDesignNodePosition,
  patchDesignNode,
} from "./designPatch";
import { packageToYaml } from "./yaml-io";

const towerYaml = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
  "utf8",
);

describe("designPatch", () => {
  it("patchDesignNode persists normalized coordinates in exported YAML", () => {
    const base = parseAdventurePackage(towerYaml);
    const pkg = patchDesignNode(base, "room:entrance_hall", { x: 0.42, y: 0.37 });
    const yaml = packageToYaml(pkg);
    expect(yaml).toContain("design:");
    expect(yaml).toMatch(/room:entrance_hall/);
    expect(yaml).toMatch(/x:\s*0\.42/);
    expect(yaml).toMatch(/y:\s*0\.37/);
    expect(pkg.design?.layout?.nodes?.["room:entrance_hall"]).toEqual({ x: 0.42, y: 0.37 });
  });

  it("ensureDesignNodePosition seeds layout from auto-layout graph", () => {
    const base = parseAdventurePackage(towerYaml);
    const pkg = ensureDesignNodePosition(base, "room:entrance_hall");
    const entry = pkg.design?.layout?.nodes?.["room:entrance_hall"];
    expect(entry).toBeDefined();
    expect(Number.isFinite(entry!.x)).toBe(true);
    expect(Number.isFinite(entry!.y)).toBe(true);
  });

  it("clearDesignLayoutNodes removes nodes but keeps links", () => {
    const base = parseAdventurePackage(towerYaml);
    let pkg = patchDesignNode(base, "room:entrance_hall", { x: 0.1, y: 0.2 });
    pkg = {
      ...pkg,
      design: {
        ...pkg.design!,
        layout: {
          ...pkg.design!.layout!,
          links: [
            {
              from: "room:entrance_hall",
              to: "room:grounds",
              kind: "passage",
            },
          ],
        },
      },
    };
    pkg = clearDesignLayoutNodes(pkg);
    expect(pkg.design?.layout?.nodes).toBeUndefined();
    expect(pkg.design?.layout?.links?.length).toBe(1);
  });
});