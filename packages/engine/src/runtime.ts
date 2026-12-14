import { evaluateCondition, isAccessible } from "./conditions.js";
import { interpolateTimerPlaceholders, resolveDescriptionVariants } from "./descriptions.js";
import {
  objectBlockedByRoomMonster,
  objectHasInteractionGate,
  objectInteractionGateOpen,
  resolveObjectMonsterBlockedMessage,
  resolveObjectScanDescription,
} from "./object-gate.js";
import { computeEffectiveCombatStats, findMonster } from "./combat.js";
import { runCombatEncounter } from "./combat-runner.js";
import { cloneState, createInitialState, executeEvents } from "./events.js";
import { findPuzzle, isPuzzleComplete, puzzleAcceptsAnswer } from "./puzzle.js";
import { createNewSaveMetadata } from "./save-slot.js";
import {
  applyRandomEncounterVictory,
  buildLingerPresenceSuffix,
  getLingerTimerId,
  isRandomEncounterExhausted,
  resolveRandomRoomEncounter,
} from "./random-encounter.js";
import { defeatedMonsterNote, getBlockingMonster } from "./room-encounter.js";
import { startTimerInstance } from "./timers.js";
import {
  hospitalRecoveryEventId,
  hospitalRecoveryNarrative,
  isHospitalRoomTarget,
  needsHospitalPlayerMessage,
  needsHospitalRecovery,
  repairHospitalLocationState,
} from "./hospital.js";
import { buildPlayerMapView, recordMapDiscovery, recordObjectScan } from "./player-map.js";
import { resolveEncounterHint } from "./encounter-copy.js";
import { adventureIsHungarian, playerCopy } from "./locale.js";
import { resolveQrPayload } from "./qr.js";
import { formatTimerTimeForPlayer } from "./timer-schedule.js";
import { processTimerExpirations } from "./timer-processing.js";
import type {
  AdventurePackage,
  GameView,
  ObjectDefinition,
  RoomDefinition,
  RuntimeOutcome,
  SaveSlot,
  StateStore,
} from "./types.js";

export class GameRuntime {
  private pkg: AdventurePackage;
  private state: StateStore;
  private statusMessage: string;
  /** UI scene only — not persisted in save. */
  private focusedObjectId: string | null = null;
  /** First object view after scan shows base description before variants. */
  private suppressObjectVariantsOnce = false;
  /** Last combat log lines (not persisted). */
  private combatLog: string[] | null = null;
  /** Room entry waiting on fight (dismiss by scanning any QR; not persisted). */
  private pendingEncounter: { roomId: string; monsterId: string } | null = null;
  /** Replaces room description in the main panel (not persisted). */
  private mainPanelNarrative: string | null = null;
  /** Object scan text captured before interaction events mutate state (gated objects). */
  private pendingObjectScanDescription: string | null = null;
  private saveCreatedAt: string;
  private saveLastPlayedAt: string;

  constructor(pkg: AdventurePackage, saved?: SaveSlot) {
    this.pkg = pkg;
    if (saved && saved.adventure_id !== pkg.adventure.id) {
      throw new Error("Save belongs to a different adventure");
    }
    this.state = normalizeState(saved?.state ?? createInitialState());
    this.state = repairHospitalLocationState(this.pkg, this.state);
    if (saved) {
      this.saveCreatedAt = saved.created_at;
      this.saveLastPlayedAt = saved.last_played_at;
    } else {
      const meta = createNewSaveMetadata(pkg);
      this.saveCreatedAt = meta.created_at;
      this.saveLastPlayedAt = meta.last_played_at;
    }
    this.statusMessage = "";
  }

  getPackage(): AdventurePackage {
    return this.pkg;
  }

  toSaveSlot(): SaveSlot {
    const now = new Date().toISOString();
    this.saveLastPlayedAt = now;
    return {
      save_version: 1,
      adventure_id: this.pkg.adventure.id,
      adventure_version: this.pkg.adventure.version,
      created_at: this.saveCreatedAt,
      last_played_at: now,
      state: this.state,
    };
  }

  reset(): GameView {
    this.state = createInitialState();
    this.focusedObjectId = null;
    this.suppressObjectVariantsOnce = false;
    this.statusMessage = "";
    this.combatLog = null;
    this.pendingEncounter = null;
    this.mainPanelNarrative = null;
    this.pendingObjectScanDescription = null;
    return this.buildView();
  }

  leaveObjectFocus(): GameView {
    this.focusedObjectId = null;
    this.suppressObjectVariantsOnce = false;
    this.pendingObjectScanDescription = null;
    this.statusMessage = "";
    return this.buildView();
  }

  /** Submit a text answer for the puzzle active on the current object or room. */
  submitPuzzleAnswer(puzzleId: string, answer: string): RuntimeOutcome {
    this.refreshTimers();
    const activeId = this.activePuzzleId();
    if (!activeId) {
      this.statusMessage = playerCopy(
        this.pkg,
        "There is no puzzle to answer here.",
        "Itt nincs megoldandó rejtvény.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    if (puzzleId !== activeId) {
      this.statusMessage = playerCopy(
        this.pkg,
        "That puzzle is not active.",
        "Ez a rejtvény most nem aktív.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    const puzzle = findPuzzle(this.pkg, puzzleId);
    if (!puzzle) {
      this.statusMessage = `Unknown puzzle: ${puzzleId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    if (isPuzzleComplete(this.pkg, this.state, puzzleId)) {
      this.statusMessage = "";
      return {
        ok: false,
        reason: playerCopy(this.pkg, "Puzzle already solved.", "A rejtvény már meg van oldva."),
        view: this.buildView(),
      };
    }
    if (!puzzleAcceptsAnswer(puzzle, answer)) {
      this.statusMessage = playerCopy(
        this.pkg,
        "That answer does not match.",
        "Ez a válasz nem jó.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    let next = cloneState(this.state);
    next.world_state.flags[puzzle.completion_flag] = true;
    this.state = next;
    if (puzzle.success_events?.length) {
      this.state = executeEvents(this.pkg, this.state, puzzle.success_events);
    }
    this.statusMessage = puzzle.success_message.trim();
    return { ok: true, view: this.buildView() };
  }

  /** Resolve QR payload: mapping code, engine://room/id, or engine://object/id */
  handleQrPayload(payload: string): RuntimeOutcome {
    this.combatLog = null;
    this.mainPanelNarrative = null;
    this.pendingObjectScanDescription = null;
    this.refreshTimers();
    const trimmed = payload.trim();
    const target = resolveQrPayload(this.pkg, trimmed);
    if (!target) {
      this.statusMessage = playerCopy(
        this.pkg,
        `Unknown QR code: ${trimmed}`,
        `Ismeretlen QR-kód: ${trimmed}`,
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    if (this.pendingEncounter) {
      const samePendingRoom =
        target.type === "room" && target.id === this.pendingEncounter.roomId;
      this.dismissPendingEncounter();
      if (samePendingRoom) {
        if (needsHospitalRecovery(this.state)) {
          if (isHospitalRoomTarget(this.pkg, target)) {
            return this.completeHospitalRecovery(target.id);
          }
          return {
            ok: false,
            reason: needsHospitalPlayerMessage(this.pkg),
            view: this.buildView(),
          };
        }
        return this.enterRoom(target.id);
      }
    }

    if (needsHospitalRecovery(this.state)) {
      if (isHospitalRoomTarget(this.pkg, target)) {
        return this.completeHospitalRecovery(target.id);
      }
      return {
        ok: false,
        reason: needsHospitalPlayerMessage(this.pkg),
        view: this.buildView(),
      };
    }

    if (target.type === "adventure") {
      this.statusMessage = playerCopy(
        this.pkg,
        "Open the app home page to install adventures — this code is not used during play.",
        "A kaland telepítéséhez az alkalmazás kezdőlapja kell — játék közben ez a kód nem használható.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    if (target.type === "room") {
      return this.enterRoom(target.id);
    }
    if (target.type === "monster") {
      this.statusMessage = playerCopy(
        this.pkg,
        "Foes are faced by entering the place they guard, not a separate QR.",
        "Az ellenfeleket a védett helyszín beolvasásával lehet megküzdeni, külön QR-kóddal nem.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    return this.examineObject(target.id);
  }

  private completeHospitalRecovery(roomId: string): RuntimeOutcome {
    const recoveryId = hospitalRecoveryEventId(this.pkg);
    if (!this.pkg.events.some((e) => e.id === recoveryId)) {
      this.statusMessage = `Missing recovery event: ${recoveryId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    this.pendingEncounter = null;
    this.combatLog = null;
    this.state = executeEvents(this.pkg, this.state, [recoveryId]);
    this.statusMessage = "";
    return this.enterRoom(roomId);
  }

  enterEntryRoom(): RuntimeOutcome {
    const entryId = this.pkg.adventure.entry_room;
    if (!entryId) {
      this.statusMessage = "This adventure has no entry_room defined.";
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    return this.enterRoom(entryId);
  }

  enterRoom(roomId: string): RuntimeOutcome {
    this.refreshTimers();
    const room = this.pkg.rooms.find((r) => r.id === roomId);
    if (!room) {
      this.statusMessage = `Unknown room: ${roomId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    this.state = recordMapDiscovery(this.state, room.id);

    if (!isAccessible(this.pkg, this.state, room.required_condition)) {
      const hint = room.required_condition
        ? describeCondition(this.pkg, this.state, room.required_condition)
        : playerCopy(this.pkg, "Something blocks the way.", "Valami elállja az utat.");
      const narrative = playerCopy(
        this.pkg,
        `You cannot enter ${room.title} yet. ${hint}`,
        `Még nem léphetsz be: ${room.title}. ${hint}`,
      );
      this.focusedObjectId = null;
      this.mainPanelNarrative = narrative;
      this.statusMessage = "";
      return { ok: false, reason: narrative, view: this.buildView() };
    }

    const random = resolveRandomRoomEncounter(this.pkg, this.state, room);
    this.state = random.state;
    if (random.monsterId) {
      this.pendingEncounter = { roomId: room.id, monsterId: random.monsterId };
      this.focusedObjectId = null;
      this.combatLog = null;
      this.statusMessage = "";
      return { ok: true, view: this.buildView() };
    }

    const blocker = getBlockingMonster(this.pkg, this.state, room);
    if (blocker) {
      this.pendingEncounter = { roomId: room.id, monsterId: blocker.id };
      this.focusedObjectId = null;
      this.combatLog = null;
      this.statusMessage = "";
      return { ok: true, view: this.buildView() };
    }

    return this.finishEnterRoom(room.id);
  }

  /** Player chose to fight a pending room guard (in-app prompt). */
  confirmEncounterFight(): RuntimeOutcome {
    const pending = this.pendingEncounter;
    if (!pending) {
      this.statusMessage = playerCopy(
        this.pkg,
        "Nothing to fight right now.",
        "Most nincs harcra alkalmas ellenfél.",
      );
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    const fought = this.runCombat(pending.monsterId);
    if (!fought.ok) {
      return fought;
    }
    if (fought.defeat) {
      this.pendingEncounter = null;
      this.state = repairHospitalLocationState(this.pkg, this.state);
      return fought;
    }
    this.pendingEncounter = null;
    return this.finishEnterRoom(pending.roomId);
  }

  /** Scan object QR: reveal description (like entering an object scene), then run interaction events. */
  examineObject(objectId: string): RuntimeOutcome {
    this.refreshTimers();
    const object = this.pkg.objects.find((o) => o.id === objectId);
    if (!object) {
      this.statusMessage = `Unknown object: ${objectId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    this.focusedObjectId = objectId;
    const hasInteractionGate = objectHasInteractionGate(this.pkg, object);
    const monsterBlocksObject = objectBlockedByRoomMonster(this.pkg, this.state, object);

    if (monsterBlocksObject) {
      this.suppressObjectVariantsOnce = false;
      this.pendingObjectScanDescription = resolveObjectMonsterBlockedMessage(
        this.pkg,
        monsterBlocksObject.room,
        monsterBlocksObject.monster,
      );
    } else if (hasInteractionGate) {
      this.suppressObjectVariantsOnce = false;
      this.pendingObjectScanDescription = resolveObjectScanDescription(
        this.pkg,
        this.state,
        object,
      );
      if (objectInteractionGateOpen(this.pkg, this.state, object) && object.interaction_events?.length) {
        this.state = executeEvents(this.pkg, this.state, object.interaction_events);
      }
    } else {
      this.pendingObjectScanDescription = null;
      const resolvedBefore = resolveObjectDescription(this.pkg, this.state, object);
      const firstLook = resolvedBefore === object.description;
      this.suppressObjectVariantsOnce = firstLook;
      if (firstLook && object.interaction_events?.length) {
        this.state = executeEvents(this.pkg, this.state, object.interaction_events);
      }
    }

    this.state = recordObjectScan(this.state, objectId);
    this.mainPanelNarrative = null;
    this.statusMessage = "";
    return { ok: true, view: this.buildView() };
  }

  /** @deprecated Use examineObject — kept for tests calling interactObject. */
  interactObject(objectId: string): RuntimeOutcome {
    return this.examineObject(objectId);
  }

  private activePuzzleId(): string | null {
    if (this.pendingEncounter) {
      return null;
    }
    if (this.focusedObjectId != null) {
      const object = this.pkg.objects.find((o) => o.id === this.focusedObjectId);
      return object?.puzzle ?? null;
    }
    const roomId = this.state.player_state.current_room;
    if (!roomId) {
      return null;
    }
    const room = this.pkg.rooms.find((r) => r.id === roomId);
    return room?.puzzle ?? null;
  }

  buildView(): GameView {
    this.refreshTimers();
    this.dismissStaleRandomEncounter();
    const roomId = this.state.player_state.current_room;
    const room = roomId ? this.pkg.rooms.find((r) => r.id === roomId) : undefined;

    const focusedDef =
      this.focusedObjectId != null
        ? this.pkg.objects.find((o) => o.id === this.focusedObjectId)
        : undefined;

    const stats = computeEffectiveCombatStats(this.pkg, this.state);

    let pending_encounter: GameView["pending_encounter"] = null;
    if (this.pendingEncounter) {
      const targetRoom = this.pkg.rooms.find((r) => r.id === this.pendingEncounter!.roomId);
      const monster = findMonster(this.pkg, this.pendingEncounter.monsterId);
      if (targetRoom && monster) {
        let presence =
          monster.presence_description?.trim() ||
          `${monster.title} blocks the way (HP ${monster.hp}, DMG ${monster.damage}).`;
        const randCfg = targetRoom.random_encounter;
        if (randCfg?.monster === monster.id) {
          presence += buildLingerPresenceSuffix(
            this.pkg,
            this.state,
            randCfg,
            monster.title,
          );
        }
        pending_encounter = {
          room_id: targetRoom.id,
          room_title: targetRoom.title,
          room_description: resolveRoomDescription(this.pkg, this.state, targetRoom),
          monster_id: monster.id,
          monster_title: monster.title,
          monster_presence: presence,
          monster_hp: monster.hp,
          monster_damage: monster.damage,
        };
      }
    }

    const scene = this.pendingEncounter
      ? "encounter"
      : focusedDef
        ? "object"
        : room
          ? "room"
          : "nowhere";

    let dev_room_objects: GameView["dev_room_objects"] = [];
    if (room?.objects?.length) {
      dev_room_objects = room.objects
        .map((oid) => this.pkg.objects.find((o) => o.id === oid))
        .filter((o): o is NonNullable<typeof o> => Boolean(o))
        .filter((o) => isAccessible(this.pkg, this.state, o.required_condition))
        .map((o) => ({ id: o.id, title: o.title }));
    }

    let focused_object: GameView["focused_object"] = null;
    if (focusedDef) {
      let description: string;
      if (this.pendingObjectScanDescription != null) {
        description = this.pendingObjectScanDescription;
        this.pendingObjectScanDescription = null;
      } else if (this.suppressObjectVariantsOnce) {
        description = focusedDef.description;
        this.suppressObjectVariantsOnce = false;
      } else if (objectHasInteractionGate(this.pkg, focusedDef)) {
        description = resolveObjectScanDescription(this.pkg, this.state, focusedDef);
      } else {
        description = resolveObjectDescription(this.pkg, this.state, focusedDef);
      }
      focused_object = {
        id: focusedDef.id,
        title: focusedDef.title,
        description,
      };
    }

    const inventory = this.state.world_state.inventory.map((id) => {
      const item = this.pkg.items.find((i) => i.id === id);
      return { id, title: item?.title ?? id };
    });

    const qr_codes = this.pkg.qr_mappings
      .filter((m) => m.code)
      .filter((m) => (m.target as { type: string }).type !== "monster")
      .map((m) => {
        const t = m.target as { type: string; id: string };
        let label = `${t.type}:${t.id}`;
        if (t.type === "room") {
          label = this.pkg.rooms.find((r) => r.id === t.id)?.title ?? label;
        } else if (t.type === "object") {
          label = this.pkg.objects.find((o) => o.id === t.id)?.title ?? label;
        } else if (t.type === "adventure" && t.id === this.pkg.adventure.id) {
          label = adventureIsHungarian(this.pkg)
            ? `Telepítés · ${this.pkg.adventure.title}`
            : `Install · ${this.pkg.adventure.title}`;
        }
        return {
          code: m.code as string,
          label,
        };
      });

    const dev_timers = Object.entries(this.state.world_state.timers).map(([id, inst]) => ({
      id,
      state: inst.state,
      expires_at: inst.expires_at,
    }));

    const needsHospital = needsHospitalRecovery(this.state);
    let room_description: string | null = room
      ? buildRoomDescriptionForView(this.pkg, this.state, room)
      : null;
    if (needsHospital) {
      room_description = hospitalRecoveryNarrative(this.pkg);
    } else if (this.mainPanelNarrative && room) {
      room_description = this.mainPanelNarrative;
    }

    const narrativeInMainPanel =
      needsHospital || (Boolean(this.mainPanelNarrative) && Boolean(room));

    let scene_image: string | null = null;
    if (scene === "object" && focusedDef?.image?.trim()) {
      scene_image = focusedDef.image.trim();
    } else if (scene === "encounter" && this.pendingEncounter) {
      const encounterMonster = findMonster(this.pkg, this.pendingEncounter.monsterId);
      if (encounterMonster?.image?.trim()) {
        scene_image = encounterMonster.image.trim();
      } else if (room?.image?.trim()) {
        scene_image = room.image.trim();
      }
    } else if (scene === "room" && room?.image?.trim()) {
      scene_image = room.image.trim();
    }

    const activePuzzleId = this.activePuzzleId();
    let puzzle_prompt: GameView["puzzle_prompt"] = null;
    if (activePuzzleId && findPuzzle(this.pkg, activePuzzleId)) {
      puzzle_prompt = {
        id: activePuzzleId,
        accepts_input: !isPuzzleComplete(this.pkg, this.state, activePuzzleId),
      };
    }

    return {
      adventure_title: this.pkg.adventure.title,
      scene,
      room_id: room?.id ?? null,
      room_title: room?.title ?? null,
      room_description,
      scene_image,
      dev_room_objects,
      dev_timers,
      focused_object,
      puzzle_prompt,
      inventory,
      flags: { ...this.state.world_state.flags },
      hp: stats.effectiveHp,
      damage: stats.effectiveDamage,
      score: this.state.player_state.score,
      pending_encounter,
      status_message: narrativeInMainPanel ? "" : this.statusMessage,
      qr_codes,
      is_complete: isAdventureComplete(this.pkg, this.state),
      end_message: isAdventureComplete(this.pkg, this.state)
        ? (this.pkg.adventure.end_message?.trim() || null)
        : null,
      combat_log: this.combatLog,
      needs_hospital_recovery: needsHospital,
      encounter_hint: resolveEncounterHint(this.pkg),
      player_map: buildPlayerMapView(this.pkg, this.state),
    };
  }

  private finishEnterRoom(roomId: string): RuntimeOutcome {
    const room = this.pkg.rooms.find((r) => r.id === roomId);
    if (!room) {
      this.statusMessage = `Unknown room: ${roomId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    this.focusedObjectId = null;
    this.mainPanelNarrative = null;
    this.state = {
      ...this.state,
      player_state: { ...this.state.player_state, current_room: room.id },
    };
    if (room.entry_events?.length) {
      const runEntryEvents =
        !room.entry_events_condition ||
        isAccessible(this.pkg, this.state, room.entry_events_condition);
      if (runEntryEvents) {
        this.state = executeEvents(this.pkg, this.state, room.entry_events);
      }
    }
    this.statusMessage = "";
    return { ok: true, view: this.buildView() };
  }

  private runCombat(
    monsterId: string,
  ): RuntimeOutcome & { defeat?: boolean } {
    const monster = findMonster(this.pkg, monsterId);
    try {
      const result = runCombatEncounter(this.pkg, this.state, monsterId);
      if (!result.ok) {
        this.statusMessage = playerCopy(
          this.pkg,
          "Combat could not complete.",
          "A harc nem fejeződött be.",
        );
        return { ok: false, reason: this.statusMessage, view: this.buildView() };
      }
      this.state = result.state;
      this.combatLog = result.combat.log;
      this.focusedObjectId = null;
      if (result.combat.outcome === "victory") {
        const pending = this.pendingEncounter;
        if (pending?.monsterId === monsterId) {
          const room = this.pkg.rooms.find((r) => r.id === pending.roomId);
          if (room) {
            this.state = applyRandomEncounterVictory(this.state, room, monsterId);
          }
        }
        const foe = monster?.title ?? playerCopy(this.pkg, "Foe", "Ellenfél");
        this.statusMessage = playerCopy(
          this.pkg,
          `${foe} defeated.`,
          `${foe} legyőzve.`,
        );
        return { ok: true, view: this.buildView(), defeat: false };
      }
      this.statusMessage = "";
      return { ok: true, view: this.buildView(), defeat: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Combat failed.";
      this.statusMessage = msg;
      return { ok: false, reason: msg, view: this.buildView() };
    }
  }

  /** Random-encounter pending UI ends when the foe leaves or is exhausted. */
  private dismissStaleRandomEncounter(): void {
    const pending = this.pendingEncounter;
    if (!pending) {
      return;
    }
    const room = this.pkg.rooms.find((r) => r.id === pending.roomId);
    const config = room?.random_encounter;
    if (!config || config.monster !== pending.monsterId) {
      return;
    }
    if (isRandomEncounterExhausted(this.state, config)) {
      this.pendingEncounter = null;
      return;
    }
    if (!this.state.world_state.flags[config.active_flag]) {
      this.pendingEncounter = null;
    }
  }

  private dismissPendingEncounter(): void {
    const pending = this.pendingEncounter;
    if (!pending) {
      return;
    }
    const room = this.pkg.rooms.find((r) => r.id === pending.roomId);
    this.pendingEncounter = null;
    this.combatLog = null;
    const lingerId = room ? getLingerTimerId(room) : undefined;
    if (lingerId) {
      const inst = this.state.world_state.timers[lingerId];
      if (!inst || inst.state !== "active") {
        this.state = startTimerInstance(this.pkg, this.state, lingerId);
      }
    }
  }

  private refreshTimers(): void {
    this.state = processTimerExpirations(this.pkg, this.state);
  }

}

export function resolveRoomDescription(
  pkg: AdventurePackage,
  state: StateStore,
  room: RoomDefinition,
): string {
  return resolveDescriptionVariants(
    pkg,
    state,
    room.description,
    room.description_variants,
  );
}

function buildRoomDescriptionForView(
  pkg: AdventurePackage,
  state: StateStore,
  room: RoomDefinition,
): string {
  let text = resolveRoomDescription(pkg, state, room);
  const blocker = getBlockingMonster(pkg, state, room);
  if (blocker) {
    return text;
  }
  const corpse = defeatedMonsterNote(pkg, room);
  if (corpse && room.blocking_encounter) {
    text = `${text.trim()}\n\n${corpse}`;
  }
  return text;
}

export function resolveObjectDescription(
  pkg: AdventurePackage,
  state: StateStore,
  object: ObjectDefinition,
): string {
  return resolveDescriptionVariants(
    pkg,
    state,
    object.description,
    object.description_variants,
  );
}

function isAdventureComplete(pkg: AdventurePackage, state: StateStore): boolean {
  const flag = pkg.adventure.completion_flag;
  if (!flag) {
    return false;
  }
  return state.world_state.flags[flag] === true;
}

function normalizeState(state: StateStore): StateStore {
  let next = state;
  if (typeof state.player_state.damage !== "number") {
    next = {
      ...next,
      player_state: { ...next.player_state, damage: 1 },
    };
  }
  if (typeof next.world_state.encounter_nonce !== "number") {
    next = {
      ...next,
      world_state: { ...next.world_state, encounter_nonce: 0 },
    };
  }
  if (!Array.isArray(next.world_state.discovered_rooms)) {
    next = {
      ...next,
      world_state: { ...next.world_state, discovered_rooms: [] },
    };
  }
  if (!Array.isArray(next.world_state.scanned_objects)) {
    next = {
      ...next,
      world_state: { ...next.world_state, scanned_objects: [] },
    };
  }
  return next;
}

function describeCondition(
  pkg: AdventurePackage,
  state: StateStore,
  conditionId: string,
): string {
  const def = pkg.conditions.find((c) => c.id === conditionId);
  if (!def) {
    return "";
  }

  try {
    if (evaluateCondition(pkg, state, conditionId)) {
      return "";
    }
  } catch {
    return "";
  }

  const params = def.parameters ?? {};

  if (def.type === "and") {
    const operands = params.operands as string[];
    for (const id of operands) {
      if (!evaluateCondition(pkg, state, id)) {
        const hint = describeCondition(pkg, state, id);
        if (hint) {
          return hint;
        }
      }
    }
  }

  if (def.type === "inventory_contains") {
    const itemId = params.item as string;
    const item = pkg.items.find((i) => i.id === itemId);
    return playerCopy(
      pkg,
      `You need: ${item?.title ?? itemId}.`,
      `Szükséged van: ${item?.title ?? itemId}.`,
    );
  }

  if (def.type === "timer_active") {
    const timerId = params.timer as string;
    const inst = state.world_state.timers[timerId];
    if (inst?.state === "active") {
      const template =
        typeof params.blocked_message === "string" && params.blocked_message.trim()
          ? params.blocked_message.trim()
          : playerCopy(
              pkg,
              "Settling dust blocks the way. Try again after {time}.",
              "A varázslat még tart. Próbáld újra {time} után.",
            );
      return interpolateTimerPlaceholders(state, template, timerId);
    }
  }

  if (def.type === "flag_equals" && params.value === true) {
    const flag = params.flag as string;
    const active = Object.entries(state.world_state.timers).find(
      ([, inst]) => inst.state === "active",
    );
    if (active) {
      const when = formatTimerTimeForPlayer(active[1].expires_at);
      return playerCopy(
        pkg,
        `Settling dust blocks the way. Try again after ${when}.`,
        `A varázslat még tart. Próbáld újra ${when} után.`,
      );
    }
    return playerCopy(
      pkg,
      `Required progress (“${flag}”) is not complete yet.`,
      `Még nem teljesült a szükséges feltétel („${flag}”).`,
    );
  }

  return playerCopy(
    pkg,
    `Condition "${conditionId}" is not satisfied yet.`,
    `A feltétel („${conditionId}”) még nem teljesült.`,
  );
}