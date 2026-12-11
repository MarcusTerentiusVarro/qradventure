import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import { assertValidAdventurePackage } from "./validate.js";

const coffeeYaml = `
adventure: { id: t, title: T, version: "1", entry_room: buf }
rooms:
  - id: buf
    title: Buffet
    description: d
    objects: [kavegep]
objects:
  - id: kavegep
    title: Coffee machine
    description: Generic machine text.
    required_condition: van_kapszula
    interaction_events: [kave_megvan]
    description_variants:
      - required_condition: van_kave
        description: Already have coffee.
      - required_condition: van_kapszula
        description: You use your capsule now.
items:
  - id: kapszula
    title: capsule
  - id: kave
    title: coffee
events:
  - id: kave_megvan
    actions:
      - type: add_item
        parameters: { item: kave }
      - type: remove_item
        parameters: { item: kapszula }
conditions:
  - id: van_kapszula
    type: inventory_contains
    parameters: { item: kapszula }
  - id: van_kave
    type: inventory_contains
    parameters: { item: kave }
monsters: []
timers: []
qr_mappings:
  - id: buf_qr
    code: BUF
    target: { type: room, id: buf }
  - id: machine_qr
    code: MACHINE
    target: { type: object, id: kavegep }
`;

describe("object interaction gate", () => {
  const pkg = parseAdventurePackage(coffeeYaml);
  assertValidAdventurePackage(pkg);

  function rtWithInventory(...items: string[]) {
    const state = createInitialState();
    state.player_state.current_room = "buf";
    state.world_state.inventory = [...items];
    return new GameRuntime(pkg, {
      save_version: 1,
      adventure_id: "t",
      adventure_version: "1",
      created_at: new Date().toISOString(),
      last_played_at: new Date().toISOString(),
      state,
    });
  }

  it("gate closed: base or variant text, no interaction events", () => {
    const rt = rtWithInventory();
    const scan = rt.handleQrPayload("MACHINE");
    expect(scan.ok).toBe(true);
    expect(scan.view.focused_object?.description).toMatch(/Generic machine/);
    expect(scan.view.inventory.some((i) => i.id === "kave")).toBe(false);
  });

  it("gate closed with coffee: variant text, no interaction", () => {
    const rt = rtWithInventory("kave");
    rt.handleQrPayload("MACHINE");
    expect(rt.buildView().focused_object?.description).toMatch(/Already have coffee/);
    expect(rt.buildView().inventory).toHaveLength(1);
  });

  it("gate open with capsule: variant text and interaction events", () => {
    const rt = rtWithInventory("kapszula");
    const scan = rt.handleQrPayload("MACHINE");
    const view = scan.view;
    expect(view.focused_object?.description).toMatch(/use your capsule/i);
    expect(view.inventory.some((i) => i.id === "kave")).toBe(true);
    expect(view.inventory.some((i) => i.id === "kapszula")).toBe(false);
  });

  it("optional blocked_description overrides when gate is closed and no variant matches", () => {
    const obj = pkg.objects.find((o) => o.id === "kavegep")!;
    const pkgOverride = {
      ...pkg,
      objects: [
        {
          ...obj,
          description_variants: undefined,
          required_condition_blocked_description: "Custom blocked override.",
        },
      ],
    };
    const rt = rtWithInventory();
    const rt2 = new GameRuntime(pkgOverride, rt.toSaveSlot());
    rt2.handleQrPayload("MACHINE");
    expect(rt2.buildView().focused_object?.description).toMatch(/Custom blocked override/);
  });
});