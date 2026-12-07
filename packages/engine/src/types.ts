export type EntityTargetType = "room" | "object";

export interface AdventureMeta {
  id: string;
  title: string;
  version: string;
  author?: string;
  description?: string;
  language?: string;
}

export interface RoomDefinition {
  id: string;
  title: string;
  description: string;
  image?: string;
  objects?: string[];
  entry_events?: string[];
  required_condition?: string;
}

export interface DescriptionVariant {
  required_condition: string;
  description: string;
}

export interface ObjectDefinition {
  id: string;
  title: string;
  description: string;
  description_variants?: DescriptionVariant[];
  image?: string;
  interaction_events?: string[];
  required_condition?: string;
}

export interface ItemDefinition {
  id: string;
  title: string;
  description?: string;
}

export interface EventAction {
  type: string;
  parameters?: Record<string, unknown>;
}

export interface EventDefinition {
  id: string;
  actions: EventAction[];
}

export interface ConditionDefinition {
  id: string;
  type: string;
  parameters?: Record<string, unknown>;
}

export interface QrMappingTarget {
  type: EntityTargetType;
  id: string;
}

/** Normative ch.5 shape; optional `code` is the raw QR payload string. */
export interface QrMapping {
  id: string;
  code?: string;
  target: QrMappingTarget | string;
}

export interface AdventurePackage {
  adventure: AdventureMeta;
  rooms: RoomDefinition[];
  objects: ObjectDefinition[];
  items: ItemDefinition[];
  monsters: unknown[];
  timers: unknown[];
  events: EventDefinition[];
  conditions: ConditionDefinition[];
  qr_mappings: QrMapping[];
}

export interface WorldState {
  inventory: string[];
  flags: Record<string, boolean>;
  timers: Record<string, unknown>;
}

export interface PlayerState {
  current_room: string | null;
  hp: number;
  score: number;
}

export interface StateStore {
  world_state: WorldState;
  player_state: PlayerState;
}

export interface SaveSlot {
  save_version: 1;
  adventure_id: string;
  state: StateStore;
  /** Last player-facing status line (denial, object result, etc.). */
  status_message: string;
}

export interface ObjectView {
  id: string;
  title: string;
  description: string;
  accessible: boolean;
}

export interface GameView {
  adventure_title: string;
  room_id: string | null;
  room_title: string | null;
  room_description: string | null;
  objects: ObjectView[];
  inventory: { id: string; title: string }[];
  flags: Record<string, boolean>;
  hp: number;
  score: number;
  status_message: string;
  qr_codes: { code: string; label: string }[];
}

export type RuntimeOutcome =
  | { ok: true; view: GameView }
  | { ok: false; view: GameView; reason: string };