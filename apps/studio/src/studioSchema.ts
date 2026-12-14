/** Mirrors packages/engine/src/validate.ts MVP sets for Studio editors. */

export const ACTION_TYPES = [
  "add_item",
  "remove_item",
  "set_flag",
  "clear_flag",
  "modify_hp",
  "restore_hp",
  "modify_damage",
  "modify_score",
  "start_timer",
  "stop_timer",
  "expire_timer",
  "move_to_room",
  "start_combat",
] as const;

export type StudioActionType = (typeof ACTION_TYPES)[number];

export const CONDITION_TYPES = [
  "inventory_contains",
  "flag_equals",
  "timer_active",
  "timer_expired",
  "hp_at_most",
  "hp_at_least",
  "hp_equals",
  "score_at_most",
  "score_at_least",
  "score_equals",
  "current_room",
  "and",
  "or",
  "not",
] as const;

export type StudioConditionType = (typeof CONDITION_TYPES)[number];

export const QR_TARGET_TYPES = ["adventure", "room", "object", "monster"] as const;