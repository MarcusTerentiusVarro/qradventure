import { evaluateCondition, isAccessible } from "./conditions.js";
import { createInitialState, executeEvents } from "./events.js";
import type {
  AdventurePackage,
  EntityTargetType,
  GameView,
  ObjectDefinition,
  ObjectView,
  RuntimeOutcome,
  SaveSlot,
  StateStore,
} from "./types.js";

export class GameRuntime {
  private pkg: AdventurePackage;
  private state: StateStore;
  private statusMessage: string;

  constructor(pkg: AdventurePackage, saved?: SaveSlot) {
    this.pkg = pkg;
    if (saved && saved.adventure_id !== pkg.adventure.id) {
      throw new Error("Save belongs to a different adventure");
    }
    this.state = saved?.state ?? createInitialState();
    this.statusMessage =
      saved?.status_message ?? "Scan a room QR or use Simulate scan to begin.";
  }

  getPackage(): AdventurePackage {
    return this.pkg;
  }

  toSaveSlot(): SaveSlot {
    return {
      save_version: 1,
      adventure_id: this.pkg.adventure.id,
      state: this.state,
      status_message: this.statusMessage,
    };
  }

  reset(): GameView {
    this.state = createInitialState();
    this.statusMessage = "Progress cleared. Scan the courtyard to begin.";
    return this.buildView();
  }

  /** Resolve QR payload: mapping code, engine://room/id, or engine://object/id */
  handleQrPayload(payload: string): RuntimeOutcome {
    const trimmed = payload.trim();
    const target = resolvePayload(this.pkg, trimmed);
    if (!target) {
      this.statusMessage = `Unknown QR code: ${trimmed}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }
    if (target.type === "room") {
      return this.enterRoom(target.id);
    }
    return this.interactObject(target.id);
  }

  enterRoom(roomId: string): RuntimeOutcome {
    const room = this.pkg.rooms.find((r) => r.id === roomId);
    if (!room) {
      this.statusMessage = `Unknown room: ${roomId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    if (!isAccessible(this.pkg, this.state, room.required_condition)) {
      const hint = room.required_condition
        ? describeCondition(this.pkg, this.state, room.required_condition)
        : "Something blocks the way.";
      this.statusMessage = `You cannot enter ${room.title} yet. ${hint}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    this.state = {
      ...this.state,
      player_state: { ...this.state.player_state, current_room: room.id },
    };

    if (room.entry_events?.length) {
      this.state = executeEvents(this.pkg, this.state, room.entry_events);
    }

    this.statusMessage = `You enter ${room.title}.`;
    return { ok: true, view: this.buildView() };
  }

  interactObject(objectId: string): RuntimeOutcome {
    const object = this.pkg.objects.find((o) => o.id === objectId);
    if (!object) {
      this.statusMessage = `Unknown object: ${objectId}`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    const inRoom = this.objectInCurrentRoom(objectId);
    if (!inRoom && this.state.player_state.current_room) {
      this.statusMessage = `${object.title} is not here. Scan its QR where it stands.`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    if (!isAccessible(this.pkg, this.state, object.required_condition)) {
      this.statusMessage = `You cannot use ${object.title} yet.`;
      return { ok: false, reason: this.statusMessage, view: this.buildView() };
    }

    if (object.interaction_events?.length) {
      this.state = executeEvents(this.pkg, this.state, object.interaction_events);
    }

    this.statusMessage = `You interact with ${object.title}.`;
    return { ok: true, view: this.buildView() };
  }

  buildView(): GameView {
    const roomId = this.state.player_state.current_room;
    const room = roomId ? this.pkg.rooms.find((r) => r.id === roomId) : undefined;

    let objects: ObjectView[] = [];
    if (room?.objects?.length) {
      objects = room.objects
        .map((oid) => this.pkg.objects.find((o) => o.id === oid))
        .filter((o): o is NonNullable<typeof o> => Boolean(o))
        .map((o) => ({
          id: o.id,
          title: o.title,
          description: resolveObjectDescription(this.pkg, this.state, o),
          accessible: isAccessible(this.pkg, this.state, o.required_condition),
        }));
    }

    const inventory = this.state.world_state.inventory.map((id) => {
      const item = this.pkg.items.find((i) => i.id === id);
      return { id, title: item?.title ?? id };
    });

    const qr_codes = this.pkg.qr_mappings
      .filter((m) => m.code)
      .map((m) => {
        const t = m.target as { type: string; id: string };
        const entity =
          t.type === "room"
            ? this.pkg.rooms.find((r) => r.id === t.id)
            : this.pkg.objects.find((o) => o.id === t.id);
        return {
          code: m.code as string,
          label: entity?.title ?? `${t.type}:${t.id}`,
        };
      });

    return {
      adventure_title: this.pkg.adventure.title,
      room_id: room?.id ?? null,
      room_title: room?.title ?? null,
      room_description: room?.description ?? null,
      objects,
      inventory,
      flags: { ...this.state.world_state.flags },
      hp: this.state.player_state.hp,
      score: this.state.player_state.score,
      status_message: this.statusMessage,
      qr_codes,
    };
  }

  private objectInCurrentRoom(objectId: string): boolean {
    const roomId = this.state.player_state.current_room;
    if (!roomId) {
      return true;
    }
    const room = this.pkg.rooms.find((r) => r.id === roomId);
    return room?.objects?.includes(objectId) ?? false;
  }
}

function resolvePayload(
  pkg: AdventurePackage,
  payload: string,
): { type: EntityTargetType; id: string } | null {
  const mapping = pkg.qr_mappings.find((m) => m.code === payload);
  if (mapping) {
    const t = mapping.target as { type: EntityTargetType; id: string };
    return { type: t.type, id: t.id };
  }

  const engineMatch = /^engine:\/\/(room|object)\/([^/?#]+)$/i.exec(payload);
  if (engineMatch) {
    return { type: engineMatch[1] as EntityTargetType, id: engineMatch[2] };
  }

  const qrAdventureMatch = /^qr-adventure:\/\/[^/]+\/(room|object)\/([^/?#]+)$/i.exec(
    payload,
  );
  if (qrAdventureMatch) {
    return { type: qrAdventureMatch[1] as EntityTargetType, id: qrAdventureMatch[2] };
  }

  return null;
}

export function resolveObjectDescription(
  pkg: AdventurePackage,
  state: StateStore,
  object: ObjectDefinition,
): string {
  for (const variant of object.description_variants ?? []) {
    if (isAccessible(pkg, state, variant.required_condition)) {
      return variant.description;
    }
  }
  return object.description;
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
  if (def.type === "inventory_contains") {
    const itemId = def.parameters?.item as string;
    const item = pkg.items.find((i) => i.id === itemId);
    if (!state.world_state.inventory.includes(itemId)) {
      return `You need: ${item?.title ?? itemId}.`;
    }
  }
  try {
    if (!evaluateCondition(pkg, state, conditionId)) {
      return `Condition "${conditionId}" is not satisfied yet.`;
    }
  } catch {
    return "";
  }
  return "";
}