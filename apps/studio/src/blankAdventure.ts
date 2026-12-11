import type { AdventurePackage } from "@qr-adventure/engine";

/** Minimal valid package for new projects. */
export function createBlankAdventure(): AdventurePackage {
  return {
    adventure: {
      id: "my_adventure",
      title: "Untitled Adventure",
      version: "0.1.0",
      author: "",
      description: "A new QR adventure.",
      entry_room: "start",
      completion_flag: "adventure_complete",
      end_message: "Thank you for playing.",
      welcome_message: "Welcome. Scan QR codes to explore.",
      install_notice: "This adventure downloads to your device for offline play.",
    },
    rooms: [
      {
        id: "start",
        title: "Starting Location",
        description: "Describe this place for players.",
      },
    ],
    puzzles: [],
    objects: [],
    items: [],
    monsters: [],
    timers: [],
    events: [
      {
        id: "player_death",
        actions: [{ type: "set_flag", parameters: { flag: "needs_hospital" } }],
      },
    ],
    conditions: [],
    qr_mappings: [
      {
        id: "install_qr",
        code: "ADV-INSTALL",
        target: { type: "adventure", id: "my_adventure" },
      },
      {
        id: "start_qr",
        code: "ADV-START",
        target: { type: "room", id: "start" },
      },
    ],
    design: {
      layout: {
        version: 1,
        nodes: {
          "room:start": { x: 0.5, y: 0.5 },
        },
      },
    },
  };
}