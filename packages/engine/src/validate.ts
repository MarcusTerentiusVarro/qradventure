import { validateDesignDocument } from "./design.js";
import { MAX_HP } from "./events.js";
import type { AdventurePackage, EventAction, StateStore } from "./types.js";
import type { SaveSlot } from "./types.js";
import { isKnownCardThemePack } from "./cardThemePacks.js";
import type { ValidationIssue, ValidationResult, ValidationSeverity } from "./validation-types.js";
import { AdventureValidationError } from "./validation-types.js";

export { AdventureValidationError };
export type { ValidationIssue, ValidationResult, ValidationSeverity } from "./validation-types.js";

const MVP_ACTION_TYPES = new Set([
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
]);

const MVP_CONDITION_TYPES = new Set([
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
]);

function idOk(id: unknown): id is string {
  return typeof id === "string" && id.length > 0 && /^[a-z][a-z0-9_]*$/i.test(id);
}

function push(
  issues: ValidationIssue[],
  code: string,
  message: string,
  severity: ValidationSeverity = "error",
  hint?: string,
): void {
  issues.push({ code, message, severity, ...(hint ? { hint } : {}) });
}

function displayName(title: string | undefined, id: string): string {
  const t = title?.trim();
  return t || id;
}

function entityLabel(id: string, title?: string): string {
  const t = title?.trim();
  return t ? `"${t}" (${id})` : `"${id}"`;
}

function hasValidationErrors(issues: ValidationIssue[]): boolean {
  return issues.some((i) => (i.severity ?? "error") === "error");
}

function collectIds(
  items: { id: string }[],
  label: string,
  issues: ValidationIssue[],
): Set<string> {
  const seen = new Set<string>();
  for (const item of items) {
    if (!idOk(item.id)) {
      push(
        issues,
        "INVALID_IDENTIFIER",
        `${label} has invalid or empty id.`,
        "error",
        "Use ASCII letters, digits, and underscores only (e.g. vege not vége); must start with a letter.",
      );
      continue;
    }
    if (seen.has(item.id)) {
      push(issues, "INVALID_IDENTIFIER", `Duplicate ${label} id: ${item.id}`);
    }
    seen.add(item.id);
  }
  return seen;
}

function validateAction(
  pkg: AdventurePackage,
  ctx: {
    roomIds: Set<string>;
    itemIds: Set<string>;
    timerIds: Set<string>;
    monsterIds: Set<string>;
    eventId: string;
    index: number;
  },
  action: EventAction,
  issues: ValidationIssue[],
): void {
  const where = `Event "${ctx.eventId}" action ${ctx.index + 1}`;
  if (!action.type) {
    push(issues, "INVALID_ACTION_TYPE", `${where}: missing type.`);
    return;
  }
  if (!MVP_ACTION_TYPES.has(action.type)) {
    push(issues, "INVALID_ACTION_TYPE", `${where}: unknown type "${action.type}".`);
    return;
  }
  const p = action.parameters ?? {};

  switch (action.type) {
    case "add_item":
    case "remove_item": {
      const item = p.item;
      if (!idOk(item)) {
        push(issues, "INVALID_IDENTIFIER", `${where}: invalid item id.`);
      } else if (!ctx.itemIds.has(item)) {
        push(issues, "MISSING_ITEM", `${where}: unknown item "${item}".`);
      }
      break;
    }
    case "set_flag":
    case "clear_flag": {
      if (!idOk(p.flag)) {
        push(issues, "INVALID_IDENTIFIER", `${where}: invalid flag id.`);
      }
      break;
    }
    case "modify_hp":
    case "modify_damage":
    case "modify_score": {
      if (typeof p.amount !== "number" || !Number.isFinite(p.amount)) {
        push(issues, "INVALID_ACTION_PARAMETER", `${where}: amount must be a number.`);
      }
      break;
    }
    case "restore_hp":
      break;
    case "start_timer":
    case "stop_timer":
    case "expire_timer": {
      const timer = p.timer;
      if (!idOk(timer)) {
        push(issues, "INVALID_IDENTIFIER", `${where}: invalid timer id.`);
      } else if (!ctx.timerIds.has(timer)) {
        push(issues, "MISSING_TIMER", `${where}: unknown timer "${timer}".`);
      }
      break;
    }
    case "move_to_room": {
      const room = p.room;
      if (!idOk(room)) {
        push(issues, "INVALID_IDENTIFIER", `${where}: invalid room id.`);
      } else if (!ctx.roomIds.has(room)) {
        push(issues, "MISSING_ROOM", `${where}: unknown room "${room}".`);
      }
      break;
    }
    case "start_combat": {
      const monster = p.monster;
      if (!idOk(monster)) {
        push(issues, "INVALID_IDENTIFIER", `${where}: invalid monster id.`);
      } else if (!ctx.monsterIds.has(monster)) {
        push(issues, "MISSING_MONSTER", `${where}: unknown monster "${monster}".`);
      }
      break;
    }
  }
}

function validateConditionDef(
  pkg: AdventurePackage,
  ctx: {
    conditionIds: Set<string>;
    itemIds: Set<string>;
    timerIds: Set<string>;
    roomIds: Set<string>;
  },
  def: { id: string; type: string; parameters?: Record<string, unknown> },
  issues: ValidationIssue[],
): void {
  if (!idOk(def.id)) {
    push(issues, "INVALID_IDENTIFIER", `Condition has invalid id.`);
    return;
  }
  if (!MVP_CONDITION_TYPES.has(def.type)) {
    push(issues, "INVALID_CONDITION_TYPE", `Condition "${def.id}": unknown type "${def.type}".`);
    return;
  }
  const p = def.parameters ?? {};
  switch (def.type) {
    case "inventory_contains":
      if (!idOk(p.item) || !ctx.itemIds.has(p.item as string)) {
        push(issues, "MISSING_ITEM", `Condition "${def.id}": invalid or unknown item.`);
      }
      break;
    case "flag_equals":
      if (!idOk(p.flag)) {
        push(issues, "INVALID_CONDITION_PARAMETER", `Condition "${def.id}": invalid flag.`);
      }
      if (typeof p.value !== "boolean") {
        push(issues, "INVALID_CONDITION_PARAMETER", `Condition "${def.id}": value must be boolean.`);
      }
      break;
    case "timer_active":
    case "timer_expired":
      if (!idOk(p.timer) || !ctx.timerIds.has(p.timer as string)) {
        push(issues, "MISSING_TIMER", `Condition "${def.id}": invalid or unknown timer.`);
      }
      break;
    case "current_room":
      if (!idOk(p.room) || !ctx.roomIds.has(p.room as string)) {
        push(issues, "MISSING_ROOM", `Condition "${def.id}": invalid or unknown room.`);
      }
      break;
    case "hp_at_most":
    case "hp_at_least":
    case "hp_equals":
    case "score_at_most":
    case "score_at_least":
    case "score_equals":
      if (typeof p.value !== "number") {
        push(issues, "INVALID_CONDITION_PARAMETER", `Condition "${def.id}": value must be a number.`);
      }
      break;
    case "and":
    case "or":
    case "not": {
      const operands = p.operands as unknown;
      if (!Array.isArray(operands) || operands.length === 0) {
        push(issues, "INVALID_CONDITION_PARAMETER", `Condition "${def.id}": operands required.`);
        break;
      }
      if (def.type === "not" && operands.length !== 1) {
        push(issues, "INVALID_CONDITION_PARAMETER", `Condition "${def.id}": NOT needs one operand.`);
      }
      for (const op of operands) {
        if (!idOk(op) || !ctx.conditionIds.has(op)) {
          push(issues, "MISSING_CONDITION", `Condition "${def.id}": unknown operand "${op}".`);
        }
      }
      break;
    }
  }
}

/** MVP-aligned adventure package validation (Ch. 12). */
export function validateAdventurePackage(pkg: AdventurePackage): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!idOk(pkg.adventure?.id)) {
    push(issues, "MISSING_REQUIRED_FIELD", "adventure.id is required.");
  }
  if (!pkg.adventure?.title?.trim()) {
    push(issues, "MISSING_REQUIRED_FIELD", "adventure.title is required.");
  }
  if (!pkg.adventure?.version?.trim()) {
    push(issues, "MISSING_REQUIRED_FIELD", "adventure.version is required.");
  }
  if (pkg.adventure.themes && !isKnownCardThemePack(pkg.adventure.themes)) {
    push(
      issues,
      "UNKNOWN_THEME_PACK",
      `adventure.themes "${pkg.adventure.themes}" is not in apps/web/public/themes/manifest.json.`,
      "warning",
    );
  }
  if (pkg.rooms.length === 0) {
    push(issues, "MISSING_ROOM", "Adventure must define at least one room.");
  }
  if (pkg.adventure.entry_room && !pkg.rooms.some((r) => r.id === pkg.adventure.entry_room)) {
    push(issues, "MISSING_ROOM", `entry_room "${pkg.adventure.entry_room}" does not exist.`);
  }
  if (pkg.adventure.completion_flag && !pkg.adventure.end_message?.trim()) {
    push(issues, "MISSING_REQUIRED_FIELD", "completion_flag set but end_message is missing.");
  }

  const roomIds = collectIds(pkg.rooms, "room", issues);
  const puzzleIds = collectIds(pkg.puzzles ?? [], "puzzle", issues);
  const objectIds = collectIds(pkg.objects, "object", issues);
  collectIds(pkg.items, "item", issues);
  const itemIds = new Set(pkg.items.map((i) => i.id));
  const monsterIds = collectIds(pkg.monsters as { id: string }[], "monster", issues);
  const timerIds = collectIds(pkg.timers as { id: string }[], "timer", issues);
  collectIds(pkg.events, "event", issues);
  const conditionIds = collectIds(pkg.conditions, "condition", issues);
  collectIds(pkg.qr_mappings, "qr_mapping", issues);

  const qrCodes = new Map<string, string>();
  const qrRoomTargets = new Set<string>();
  const qrObjectTargets = new Set<string>();

  for (const mapping of pkg.qr_mappings) {
    if (mapping.code) {
      if (qrCodes.has(mapping.code)) {
        push(issues, "INVALID_QR_TARGET", `Duplicate QR code "${mapping.code}".`);
      }
      qrCodes.set(mapping.code, mapping.id);
    }
    const target = mapping.target as { type: string; id: string };
    if (target.type === "room") {
      qrRoomTargets.add(target.id);
    } else if (target.type === "object") {
      qrObjectTargets.add(target.id);
    }
    if (target.type === "room" && !roomIds.has(target.id)) {
      push(issues, "INVALID_QR_TARGET", `QR "${mapping.id}" targets unknown room.`);
    } else if (target.type === "object" && !objectIds.has(target.id)) {
      push(issues, "INVALID_QR_TARGET", `QR "${mapping.id}" targets unknown object.`);
    } else if (target.type === "adventure" && target.id !== pkg.adventure.id) {
      push(issues, "INVALID_QR_TARGET", `QR "${mapping.id}" targets wrong adventure id.`);
    } else if (target.type === "monster" && !monsterIds.has(target.id)) {
      push(issues, "INVALID_QR_TARGET", `QR "${mapping.id}" targets unknown monster.`);
    } else if (
      target.type !== "room" &&
      target.type !== "object" &&
      target.type !== "adventure" &&
      target.type !== "monster"
    ) {
      push(issues, "INVALID_QR_TARGET", `QR "${mapping.id}" has unsupported target type.`);
    }
  }

  for (const room of pkg.rooms) {
    if (!qrRoomTargets.has(room.id)) {
      push(issues, "MISSING_QR_MAPPING", `Room "${room.id}" has no QR mapping.`);
    }
  }
  for (const object of pkg.objects) {
    if (!qrObjectTargets.has(object.id)) {
      push(issues, "MISSING_QR_MAPPING", `Object "${object.id}" has no QR mapping.`);
    }
  }

  for (const puzzle of pkg.puzzles ?? []) {
    if (!idOk(puzzle.completion_flag)) {
      push(
        issues,
        "INVALID_IDENTIFIER",
        `Puzzle "${puzzle.id}": completion_flag must be a valid id.`,
      );
    }
    if (!Array.isArray(puzzle.solutions) || puzzle.solutions.length === 0) {
      push(issues, "MISSING_REQUIRED_FIELD", `Puzzle "${puzzle.id}": solutions must be a non-empty list.`);
    } else {
      for (const [index, solution] of puzzle.solutions.entries()) {
        if (typeof solution !== "string" || !solution.trim()) {
          push(
            issues,
            "INVALID_ACTION_PARAMETER",
            `Puzzle "${puzzle.id}": solutions[${index}] must be a non-empty string.`,
          );
        }
      }
    }
    if (!puzzle.success_message?.trim()) {
      push(issues, "MISSING_REQUIRED_FIELD", `Puzzle "${puzzle.id}": success_message is required.`);
    }
    for (const eid of puzzle.success_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        push(issues, "MISSING_EVENT", `Puzzle "${puzzle.id}" references unknown success_event "${eid}".`);
      }
    }
  }

  for (const room of pkg.rooms) {
    if (!room.title?.trim() || !room.description?.trim()) {
      push(issues, "MISSING_REQUIRED_FIELD", `Room "${room.id}" missing title or description.`);
    }
    if (room.puzzle) {
      if (!puzzleIds.has(room.puzzle)) {
        push(issues, "MISSING_PUZZLE", `Room "${room.id}" references unknown puzzle "${room.puzzle}".`);
      }
    }
    for (const oid of room.objects ?? []) {
      if (!objectIds.has(oid)) {
        push(issues, "MISSING_OBJECT", `Room "${room.id}" references unknown object "${oid}".`);
      }
    }
    for (const eid of room.entry_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        push(
          issues,
          "MISSING_EVENT",
          `Room "${displayName(room.title, room.id)}" references unknown event: ${eid}`,
        );
      }
    }
    if (room.required_condition && !conditionIds.has(room.required_condition)) {
      push(issues, "MISSING_CONDITION", `Room "${room.id}" references unknown condition.`);
    }
    if (room.entry_events_condition && !conditionIds.has(room.entry_events_condition)) {
      push(
        issues,
        "MISSING_CONDITION",
        `Room "${room.id}" entry_events_condition references unknown condition.`,
      );
    }
    for (const v of room.description_variants ?? []) {
      if (!conditionIds.has(v.required_condition)) {
        push(issues, "MISSING_CONDITION", `Room "${room.id}" variant references unknown condition.`);
      }
    }
    if (room.blocking_encounter && !monsterIds.has(room.blocking_encounter)) {
      push(
        issues,
        "MISSING_MONSTER",
        `Room "${room.id}" blocking_encounter references unknown monster.`,
      );
    }
    if (room.random_encounter) {
      const re = room.random_encounter;
      if (!monsterIds.has(re.monster)) {
        push(issues, "MISSING_MONSTER", `Room "${room.id}" random_encounter references unknown monster.`);
      }
      if (!idOk(re.linger_timer) || !timerIds.has(re.linger_timer)) {
        push(issues, "MISSING_TIMER", `Room "${room.id}" random_encounter references unknown linger_timer.`);
      }
      for (const flag of [re.active_flag, re.gone_flag, re.defeated_flag]) {
        if (flag && !idOk(flag)) {
          push(issues, "INVALID_IDENTIFIER", `Room "${room.id}" random_encounter has invalid flag id.`);
        }
      }
    }
  }

  for (const obj of pkg.objects) {
    if (obj.puzzle && !puzzleIds.has(obj.puzzle)) {
      push(issues, "MISSING_PUZZLE", `Object "${obj.id}" references unknown puzzle "${obj.puzzle}".`);
    }
    for (const eid of obj.interaction_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        push(
          issues,
          "MISSING_EVENT",
          `Object "${displayName(obj.title, obj.id)}" references unknown event: ${eid}`,
          "error",
          `Studio → Objects → "${displayName(obj.title, obj.id)}" → Interaction events: create event "${eid}" under Events, or remove this id.`,
        );
      }
    }
    for (const v of obj.description_variants ?? []) {
      if (!conditionIds.has(v.required_condition)) {
        push(issues, "MISSING_CONDITION", `Object "${obj.id}" variant references unknown condition.`);
      }
    }
  }

  const actionCtx = { roomIds, itemIds, timerIds, monsterIds };
  for (const event of pkg.events) {
    if (!event.actions?.length) {
      push(issues, "MISSING_REQUIRED_FIELD", `Event "${event.id}" has no actions.`);
      continue;
    }
    event.actions.forEach((action, index) => {
      validateAction(pkg, { ...actionCtx, eventId: event.id, index }, action, issues);
    });
  }

  for (const def of pkg.conditions) {
    validateConditionDef(
      pkg,
      { conditionIds, itemIds, timerIds, roomIds },
      def,
      issues,
    );
  }

  if (pkg.adventure.hospital_room && !roomIds.has(pkg.adventure.hospital_room)) {
    push(issues, "MISSING_ROOM", `hospital_room "${pkg.adventure.hospital_room}" does not exist.`);
  }
  if (pkg.adventure.death_recovery_event && !pkg.events.some((e) => e.id === pkg.adventure.death_recovery_event)) {
    push(issues, "MISSING_EVENT", `death_recovery_event "${pkg.adventure.death_recovery_event}" does not exist.`);
  }
  const deathId = pkg.adventure.death_recovery_event?.trim() || "player_death";
  const deathEv = pkg.events.find((e) => e.id === deathId);
  if (deathEv?.actions.some((a) => a.type === "move_to_room")) {
    push(
      issues,
      "INVALID_ACTION_PARAMETER",
      `Death event "${deathId}" must not move the player; use hospital QR + hospital_recovery_event.`,
    );
  }
  if (pkg.adventure.hospital_room) {
    const recoveryId = pkg.adventure.hospital_recovery_event?.trim() || "hospital_recovery";
    if (!pkg.events.some((e) => e.id === recoveryId)) {
      push(issues, "MISSING_EVENT", `hospital_recovery_event "${recoveryId}" does not exist.`);
    }
  }

  for (const monster of pkg.monsters) {
    if (typeof monster.hp !== "number" || monster.hp <= 0) {
      push(issues, "INVALID_ACTION_PARAMETER", `Monster "${monster.id}" needs hp > 0.`);
    }
    if (typeof monster.damage !== "number" || monster.damage < 0) {
      push(issues, "INVALID_ACTION_PARAMETER", `Monster "${monster.id}" needs damage >= 0.`);
    }
    if (monster.required_condition && !conditionIds.has(monster.required_condition)) {
      push(issues, "MISSING_CONDITION", `Monster "${monster.id}" references unknown condition.`);
    }
    for (const eid of monster.victory_events ?? []) {
      if (!pkg.events.some((e) => e.id === eid)) {
        push(
          issues,
          "MISSING_EVENT",
          `Monster "${displayName(monster.title, monster.id)}" references unknown victory event: ${eid}`,
          "error",
          `Studio → Monsters → "${displayName(monster.title, monster.id)}" → Victory events: add event "${eid}" under Events, or pick an existing id.`,
        );
      }
    }
  }

  for (const timer of pkg.timers) {
    if (typeof timer.duration_minutes !== "number" || timer.duration_minutes <= 0) {
      push(issues, "INVALID_ACTION_PARAMETER", `Timer "${timer.id}" needs duration_minutes > 0.`);
    }
    if (timer.expiration_event) {
      const ev = pkg.events.find((e) => e.id === timer.expiration_event);
      if (!ev) {
        push(
          issues,
          "MISSING_EVENT",
          `Timer "${timer.id}" references unknown expiration event: ${timer.expiration_event}`,
          "error",
          `Studio → Timers → "${timer.id}" → Expiration event: create event "${timer.expiration_event}" under Events, or fix the id.`,
        );
      } else {
        const expiresSelf = ev.actions.some(
          (a) =>
            a.type === "expire_timer" &&
            (a.parameters?.timer as string | undefined) === timer.id,
        );
        if (!expiresSelf) {
          push(
            issues,
            "INVALID_ACTION_PARAMETER",
            `Timer "${timer.id}" uses expiration_event "${timer.expiration_event}", but that event has no expire_timer action with timer "${timer.id}".`,
            "error",
            `Studio → Events → open "${timer.expiration_event}" → add action expire_timer with parameter timer = "${timer.id}" (linked from Timers → "${timer.id}" → Expiration event).`,
          );
        }
      }
    }
  }

  validateDesignDocument(pkg, (code, message, severity) =>
    push(issues, code, message, severity ?? "error"),
  );

  return { valid: !hasValidationErrors(issues), issues };
}

export function assertValidAdventurePackage(pkg: AdventurePackage): void {
  const result = validateAdventurePackage(pkg);
  if (!result.valid) {
    throw new AdventureValidationError(result.issues);
  }
}

function isIsoTimestamp(value: string): boolean {
  return Boolean(value.trim()) && !Number.isNaN(Date.parse(value));
}

/** Save slot checks before resuming (Ch. 10 / 12). */
export function validateSaveSlot(pkg: AdventurePackage, slot: SaveSlot): ValidationResult {
  const issues: ValidationIssue[] = [];
  if (slot.save_version !== 1) {
    push(issues, "INVALID_SAVE", "Unsupported save_version.");
  }
  if (!slot.adventure_id?.trim()) {
    push(issues, "INVALID_SAVE", "Missing adventure_id.");
  } else if (slot.adventure_id !== pkg.adventure.id) {
    push(issues, "INVALID_SAVE", "Save belongs to a different adventure.");
  }
  if (!slot.adventure_version?.trim()) {
    push(issues, "INVALID_SAVE", "Missing adventure_version.");
  } else if (slot.adventure_version !== pkg.adventure.version) {
    push(
      issues,
      "INCOMPATIBLE_VERSION",
      `Save is for package version ${slot.adventure_version}, but ${pkg.adventure.version} is installed.`,
    );
  }
  if (!isIsoTimestamp(slot.created_at)) {
    push(issues, "INVALID_SAVE", "Missing or invalid created_at metadata.");
  }
  if (!isIsoTimestamp(slot.last_played_at)) {
    push(issues, "INVALID_SAVE", "Missing or invalid last_played_at metadata.");
  }

  if (!slot.state?.world_state || !slot.state?.player_state) {
    push(issues, "INVALID_SAVE", "Save is missing state.");
    return { valid: false, issues };
  }

  const world = slot.state.world_state;
  const player = slot.state.player_state;

  if (!Array.isArray(world.inventory)) {
    push(issues, "INVALID_SAVE", "Save inventory is not an array.");
  }
  if (!world.flags || typeof world.flags !== "object") {
    push(issues, "INVALID_SAVE", "Save flags are missing.");
  } else {
    for (const [key, value] of Object.entries(world.flags)) {
      if (typeof value !== "boolean") {
        push(issues, "INVALID_SAVE", `Flag "${key}" must be true or false.`);
      }
    }
  }
  if (!world.timers || typeof world.timers !== "object") {
    push(issues, "INVALID_SAVE", "Save timers are missing.");
  }

  if (typeof player.hp !== "number" || !Number.isFinite(player.hp)) {
    push(issues, "INVALID_SAVE", "Player HP is invalid.");
  } else if (player.hp < 0 || player.hp > MAX_HP) {
    push(issues, "INVALID_SAVE", `Player HP must be between 0 and ${MAX_HP}.`);
  }
  if (typeof player.damage !== "number" || !Number.isFinite(player.damage) || player.damage < 0) {
    push(issues, "INVALID_SAVE", "Player damage is invalid.");
  }
  if (typeof player.score !== "number" || !Number.isFinite(player.score)) {
    push(issues, "INVALID_SAVE", "Player score is invalid.");
  }
  if (
    player.current_room != null &&
    (typeof player.current_room !== "string" || !player.current_room.trim())
  ) {
    push(issues, "INVALID_SAVE", "Player current_room is invalid.");
  }

  const nonce = world.encounter_nonce;
  if (nonce !== undefined && (typeof nonce !== "number" || !Number.isFinite(nonce) || nonce < 0)) {
    push(issues, "INVALID_SAVE", "Encounter nonce is invalid.");
  }

  const itemIds = new Set(pkg.items.map((i) => i.id));
  const roomIds = new Set(pkg.rooms.map((r) => r.id));
  const timerIds = new Set(pkg.timers.map((t) => t.id));

  if (Array.isArray(world.inventory)) {
    for (const item of world.inventory) {
      if (typeof item !== "string" || !itemIds.has(item)) {
        push(issues, "MISSING_ITEM", `Save inventory references unknown item "${item}".`);
      }
    }
  }

  const room = player.current_room;
  if (room != null && !roomIds.has(room)) {
    push(issues, "MISSING_ROOM", `Save current_room "${room}" is unknown.`);
  }

  if (world.timers && typeof world.timers === "object") {
    for (const [timerId, inst] of Object.entries(world.timers)) {
      if (!timerIds.has(timerId)) {
        push(issues, "MISSING_TIMER", `Save references unknown timer "${timerId}".`);
        continue;
      }
      if (!inst || typeof inst !== "object") {
        push(issues, "INVALID_SAVE", `Timer "${timerId}" instance is invalid.`);
        continue;
      }
      if (inst.state !== "active" && inst.state !== "expired") {
        push(issues, "INVALID_SAVE", `Timer "${timerId}" has invalid state.`);
      }
      if (typeof inst.expires_at !== "string" || Number.isNaN(Date.parse(inst.expires_at))) {
        push(issues, "INVALID_SAVE", `Timer "${timerId}" has invalid expires_at.`);
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

export function assertValidSaveSlot(pkg: AdventurePackage, slot: SaveSlot): void {
  const result = validateSaveSlot(pkg, slot);
  if (!result.valid) {
    throw new AdventureValidationError(result.issues);
  }
}