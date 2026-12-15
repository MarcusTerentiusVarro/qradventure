import type { GameView } from "@qr-adventure/engine";
import type { UiStrings } from "./locales/index.js";

export type CardDescriptionBlock = {
  text: string;
  foe?: boolean;
  muted?: boolean;
};

export type CardPlayCopy = {
  ribbonTitle: string;
  kind: GameView["scene"];
  blocks: CardDescriptionBlock[];
};

export function buildCardPlayCopy(
  view: GameView,
  ui: UiStrings["play"],
  developerMode: boolean,
): CardPlayCopy {
  if (view.is_complete && view.end_message) {
    return {
      ribbonTitle: view.adventure_title,
      kind: view.scene,
      blocks: [{ text: view.end_message }],
    };
  }

  if (view.scene === "object" && view.focused_object) {
    return {
      ribbonTitle: view.focused_object.title,
      kind: "object",
      blocks: [{ text: view.focused_object.description }],
    };
  }

  if (view.scene === "encounter" && view.pending_encounter) {
    const blocks: CardDescriptionBlock[] = [
      { text: view.pending_encounter.room_description },
      { text: view.pending_encounter.monster_presence, foe: true },
    ];
    if (view.encounter_hint?.trim()) {
      blocks.push({ text: view.encounter_hint, muted: true });
    }
    return {
      ribbonTitle: view.pending_encounter.room_title,
      kind: "encounter",
      blocks,
    };
  }

  if (view.scene === "room") {
    return {
      ribbonTitle: view.room_title ?? view.adventure_title,
      kind: "room",
      blocks: [{ text: view.room_description ?? "" }],
    };
  }

  if (view.scene === "nowhere") {
    if (view.needs_hospital_recovery) {
      return {
        ribbonTitle: view.room_title ?? ui.outOfAction,
        kind: "nowhere",
        blocks: [{ text: view.room_description ?? "" }],
      };
    }
    return {
      ribbonTitle: ui.readyTitle,
      kind: "nowhere",
      blocks: [
        {
          text: developerMode ? ui.readyBodyDev : ui.readyBodyPlayer,
        },
      ],
    };
  }

  return {
    ribbonTitle: view.room_title ?? view.adventure_title,
    kind: view.scene,
    blocks: [{ text: view.room_description ?? "" }],
  };
}