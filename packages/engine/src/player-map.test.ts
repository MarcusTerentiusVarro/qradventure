import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";
import {
  buildPlayerMapView,
  normalizeDiscoveredRooms,
  playerMapAvailable,
  recordMapDiscovery,
  recordObjectScan,
} from "./player-map.js";

const komtYaml = readFileSync(
  join(import.meta.dirname, "../../../adventures/komt/komt.yaml"),
  "utf8",
);

describe("player map", () => {
  it("KOMT has player map metadata", () => {
    const pkg = parseAdventurePackage(komtYaml);
    expect(playerMapAvailable(pkg)).toBe(true);
  });

  it("enterEntryRoom discovers starting location", () => {
    const pkg = parseAdventurePackage(komtYaml);
    const rt = new GameRuntime(pkg, undefined);
    const entry = pkg.adventure.entry_room;
    expect(entry).toBeTruthy();
    const outcome = rt.enterEntryRoom();
    expect(outcome.ok).toBe(true);
    const discovered = normalizeDiscoveredRooms(rt.toSaveSlot().state);
    expect(discovered).toContain(entry);
    expect(outcome.view.player_map?.markers.some((m) => m.room_id === entry && m.discovered)).toBe(
      true,
    );
  });

  it("buildPlayerMapView exposes geo markers for discovered rooms with coordinates", () => {
    const pkg = parseAdventurePackage(`
adventure: { id: t, version: 1, title: T, language: en, entry_room: a }
rooms:
  - { id: a, title: A }
  - { id: b, title: B }
objects: []
monsters: []
items: []
flags: []
variables: []
design:
  floors: [{ id: default, title: Floor, image: plans/f.png, width: 1000, height: 800 }]
  layout:
    version: 1
    nodes:
      room:a: { x: 0.2, y: 0.3, floor: default, geo: { lat: 47.5, lng: 19.04 } }
      room:b: { x: 0.7, y: 0.5, floor: default, geo: { lat: 47.51, lng: 19.05 } }
`);
    let state = createInitialState();
    state = recordMapDiscovery(state, "a");
    const view = buildPlayerMapView(pkg, state);
    expect(view?.geo_available).toBe(true);
    expect(view?.geo_markers).toHaveLength(1);
    expect(view?.geo_markers[0]).toMatchObject({ room_id: "a", lat: 47.5, lng: 19.04 });
  });

  it("buildPlayerMapView includes passage links between discovered rooms", () => {
    const pkg = parseAdventurePackage(`
adventure: { id: t, version: 1, title: T, language: en, entry_room: a }
rooms:
  - { id: a, title: A }
  - { id: b, title: B }
objects: []
monsters: []
items: []
flags: []
variables: []
design:
  floors: [{ id: default, title: Floor, image: plans/f.png, width: 1000, height: 800 }]
  layout:
    version: 1
    nodes:
      room:a: { x: 0.2, y: 0.3, floor: default }
      room:b: { x: 0.7, y: 0.5, floor: default }
    links:
      - { from: room:a, to: room:b, kind: passage, label: hall }
`);
    let state = createInitialState();
    state = recordMapDiscovery(state, "a");
    let view = buildPlayerMapView(pkg, state);
    expect(view?.passages).toHaveLength(0);
    state = recordMapDiscovery(state, "b");
    view = buildPlayerMapView(pkg, state);
    expect(view?.passages).toHaveLength(1);
    expect(view?.passages[0]).toMatchObject({
      from_x: 200,
      from_y: 240,
      to_x: 700,
      to_y: 400,
      label: "hall",
    });
  });

  it("buildPlayerMapView lists discovered rooms", () => {
    const pkg = parseAdventurePackage(komtYaml);
    let state = createInitialState();
    state = recordMapDiscovery(state, "aula");
    state = {
      ...state,
      player_state: { ...state.player_state, current_room: "aula" },
    };
    const view = buildPlayerMapView(pkg, state);
    expect(view).not.toBeNull();
    const aula = view!.markers.find((m) => m.room_id === "aula");
    expect(aula?.discovered).toBe(true);
    expect(aula?.is_current).toBe(true);
    expect(aula?.role).toBe("entry_and_hospital");
    expect(aula?.muted).toBe(true);
  });

  it("muted follows object QR scan state in a room", () => {
    const pkg = parseAdventurePackage(komtYaml);
    let state = createInitialState();
    state = recordMapDiscovery(state, "raktar");
    let view = buildPlayerMapView(pkg, state);
    const raktar = view!.markers.find((m) => m.room_id === "raktar");
    expect(raktar?.muted).toBe(false);
    state = recordObjectScan(state, "doboz");
    view = buildPlayerMapView(pkg, state);
    expect(view!.markers.find((m) => m.room_id === "raktar")?.muted).toBe(true);
  });

  it("examineObject records scanned_objects", () => {
    const pkg = parseAdventurePackage(komtYaml);
    const rt = new GameRuntime(pkg, undefined);
    rt.enterEntryRoom();
    const outcome = rt.examineObject("doboz");
    expect(outcome.ok).toBe(true);
    expect(rt.toSaveSlot().state.world_state.scanned_objects).toContain("doboz");
  });
});