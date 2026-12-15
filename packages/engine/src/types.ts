export type EntityTargetType = "room" | "object";
export type QrTargetType = EntityTargetType | "adventure" | "monster";

export interface AdventureMeta {
  id: string;
  title: string;
  version: string;
  author?: string;
  description?: string;
  language?: string;
  /** Shown when the player must visit the hospital room before other QR scans. */
  needs_hospital_message?: string;
  /** Shown under a pending room encounter (fight / retreat); default is engine copy if empty. */
  encounter_hint?: string;
  /** Main panel text after combat defeat until hospital recovery. */
  death_recovery_message?: string;
  /** Room id reached after installation / welcome (entry QR flow). */
  entry_room?: string;
  welcome_message?: string;
  /** Shown on the install / download screen before play. */
  install_notice?: string;
  /**
   * Default when an object QR is scanned but a hosting room still has an active guard or random foe.
   * Placeholders: {foe}, {room}.
   */
  object_monster_blocked_message?: string;
  /** When this flag is true, `end_message` may be shown in the player UI. */
  completion_flag?: string;
  end_message?: string;
  /** Event executed after combat defeat (default: player_death). */
  death_recovery_event?: string;
  /** Designated hospital / recovery room id (reachable only via its QR). */
  hospital_room?: string;
  /**
   * Card chrome pack id (`apps/web/public/themes/<id>/`, e.g. `basic` → `/themes/basic/light|dark`).
   * Defaults to `basic` when omitted.
   */
  themes?: string;
  /** Event when the hospital room QR is scanned while `needs_hospital` is set. */
  hospital_recovery_event?: string;
}

export interface RoomDefinition {
  id: string;
  title: string;
  description: string;
  description_variants?: DescriptionVariant[];
  image?: string;
  objects?: string[];
  entry_events?: string[];
  /** When set, entry_events run only if this condition is true. */
  entry_events_condition?: string;
  required_condition?: string;
  /** Monster guarding this room until defeated (fight / retreat prompt in UI). */
  blocking_encounter?: string;
  /**
   * Shown when an object in this room is scanned while a guard or lingering random foe blocks the room.
   * Falls back to adventure `object_monster_blocked_message`. Placeholders: {foe}, {room}.
   */
  object_monster_blocked_message?: string;
  /** One-shot / lingering random foe when scanning this room. */
  random_encounter?: RoomRandomEncounter;
  /** Optional puzzle when the player is in this room (no object focused). */
  puzzle?: string;
}

export interface RoomRandomEncounter {
  monster: string;
  /** Roll 0–999; spawn if roll < chance_per_mille (default 300 = 30%). */
  chance_per_mille?: number;
  /** Started when the player retreats; foe keeps appearing until it expires. */
  linger_timer: string;
  active_flag: string;
  gone_flag: string;
  defeated_flag?: string;
  /**
   * Appended to the monster’s presence text while the linger timer runs.
   * Placeholders: {foe}, {minutes}.
   */
  linger_presence_suffix?: string;
}

export interface DescriptionVariant {
  required_condition: string;
  description: string;
}

export interface PuzzleDefinition {
  id: string;
  /** Set to true when the player submits an accepted solution. */
  completion_flag: string;
  /** Accepted answers; compared case-insensitively after trim. */
  solutions: string[];
  /** Shown in the status area when the player solves the puzzle. */
  success_message: string;
  /** Optional events to run after a correct answer (e.g. grant items). */
  success_events?: string[];
}

export interface ObjectDefinition {
  id: string;
  title: string;
  description: string;
  description_variants?: DescriptionVariant[];
  image?: string;
  /** Puzzle id from the package `puzzles` list (question lives in description). */
  puzzle?: string;
  interaction_events?: string[];
  /**
   * Hard gate for `interaction_events` only — scan always opens the object view.
   * When false: no interaction events; description is variants/base or `required_condition_blocked_description`.
   */
  required_condition?: string;
  /** Optional override when the gate is closed; if omitted, variants + base description apply. */
  required_condition_blocked_description?: string;
}

export interface ItemDefinition {
  id: string;
  title: string;
  description?: string;
  image?: string;
  modifiers?: {
    hp?: number;
    damage?: number;
  };
}

export interface MonsterDefinition {
  id: string;
  title: string;
  hp: number;
  damage: number;
  image?: string;
  required_condition?: string;
  victory_events?: string[];
  rewards?: {
    score?: number;
  };
  /** Shown when the player scans the guarded room while this foe is active. */
  presence_description?: string;
  /** Appended to room text after victory. */
  defeated_description?: string;
  retreat_message?: string;
}

export interface PendingEncounterView {
  room_id: string;
  room_title: string;
  room_description: string;
  monster_id: string;
  monster_title: string;
  monster_presence: string;
  monster_hp: number;
  monster_damage: number;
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
  type: QrTargetType;
  id: string;
}

/** Normative ch.5 shape; optional `code` is the raw QR payload string. */
export interface QrMapping {
  id: string;
  code?: string;
  target: QrMappingTarget | string;
}

/** Optional author-facing map layout; ignored by the game runtime. */
export interface DesignGeo {
  lat: number;
  lng: number;
}

export interface DesignLayoutNode {
  /** Normalized 0–1, origin top-left. */
  x: number;
  y: number;
  floor?: string;
  geo?: DesignGeo;
  note?: string;
}

export type DesignLinkKind = "passage";

export interface DesignLayoutLink {
  id?: string;
  from: string;
  to: string;
  kind: DesignLinkKind;
  label?: string;
  note?: string;
}

export interface DesignLayout {
  version?: number;
  nodes?: Record<string, DesignLayoutNode>;
  links?: DesignLayoutLink[];
}

export interface DesignFloor {
  id: string;
  title?: string;
  image?: string;
  width?: number;
  height?: number;
}

export interface DesignDocument {
  layout?: DesignLayout;
  floors?: DesignFloor[];
}

export interface AdventurePackage {
  adventure: AdventureMeta;
  rooms: RoomDefinition[];
  puzzles: PuzzleDefinition[];
  objects: ObjectDefinition[];
  items: ItemDefinition[];
  monsters: MonsterDefinition[];
  timers: TimerDefinition[];
  events: EventDefinition[];
  conditions: ConditionDefinition[];
  qr_mappings: QrMapping[];
  /** Studio / player map metadata (not used by core runtime). */
  design?: DesignDocument;
}

export interface WorldState {
  inventory: string[];
  flags: Record<string, boolean>;
  timers: Record<string, TimerInstance>;
  /** Increments for deterministic random encounter rolls. */
  encounter_nonce?: number;
  /** Room ids revealed on the player fog-of-war map (location QR visits). */
  discovered_rooms?: string[];
  /** Object ids whose QR has been scanned at least once this save. */
  scanned_objects?: string[];
}

export interface PlayerState {
  current_room: string | null;
  hp: number;
  /** Combat damage output (MVP player stat). */
  damage: number;
  score: number;
}

export type TimerInstanceState = "active" | "expired";

export interface TimerInstance {
  state: TimerInstanceState;
  expires_at: string;
}

export interface TimerDefinition {
  id: string;
  duration_minutes: number;
  expiration_event?: string;
}

export interface StateStore {
  world_state: WorldState;
  player_state: PlayerState;
}

export interface SaveSlot {
  save_version: 1;
  adventure_id: string;
  /** Adventure package version this save was created for (§10.16). */
  adventure_version: string;
  created_at: string;
  last_played_at: string;
  state: StateStore;
}

export interface RoomObjectRef {
  id: string;
  title: string;
}

export interface FocusedObjectView {
  id: string;
  title: string;
  description: string;
}

/** Active text puzzle prompt for the player UI. */
export interface PuzzlePromptView {
  id: string;
  accepts_input: boolean;
}

export type SceneKind = "nowhere" | "room" | "object" | "encounter";

export type PlayerMapMarkerRole = "location" | "entry" | "hospital" | "entry_and_hospital";

export interface PlayerMapMarkerView {
  room_id: string;
  title: string;
  x: number;
  y: number;
  role: PlayerMapMarkerRole;
  discovered: boolean;
  is_current: boolean;
  /** Visited location with no unscanned object QRs left (or none in the room). */
  muted: boolean;
}

export interface PlayerMapFloorView {
  id: string;
  title: string;
  image: string;
  width: number;
  height: number;
}

/** Read-only passage segment on the active floor (floor pixel coords). */
export interface PlayerMapPassageView {
  from_x: number;
  from_y: number;
  to_x: number;
  to_y: number;
  label?: string;
}

/** Real-world marker when a room has design.layout geo (optional P2). */
export interface PlayerMapGeoMarkerView {
  room_id: string;
  title: string;
  lat: number;
  lng: number;
  discovered: boolean;
  is_current: boolean;
  muted: boolean;
  role: PlayerMapMarkerRole;
}

export interface PlayerMapView {
  reveal_radius_px: number;
  fog_color: string;
  active_floor_id: string;
  floors: PlayerMapFloorView[];
  markers: PlayerMapMarkerView[];
  passages: PlayerMapPassageView[];
  /** True when any room node in design has geo lat/lng (player may switch to real map). */
  geo_available: boolean;
  geo_markers: PlayerMapGeoMarkerView[];
}

export interface GameView {
  adventure_title: string;
  scene: SceneKind;
  room_id: string | null;
  room_title: string | null;
  room_description: string | null;
  /** Asset file name or path under the adventure `images/` folder (from room or focused object). */
  scene_image: string | null;
  /** Object names in the current room (developer UI only). */
  dev_room_objects: RoomObjectRef[];
  /** Active / expired timer instances (developer UI only). */
  dev_timers: { id: string; state: string; expires_at: string }[];
  focused_object: FocusedObjectView | null;
  puzzle_prompt: PuzzlePromptView | null;
  inventory: { id: string; title: string }[];
  flags: Record<string, boolean>;
  /** Current HP including best inventory HP modifier (matches combat). */
  hp: number;
  /** Damage including best inventory damage modifier (matches combat). */
  damage: number;
  score: number;
  pending_encounter: PendingEncounterView | null;
  status_message: string;
  qr_codes: { code: string; label: string }[];
  is_complete: boolean;
  end_message: string | null;
  /** Short log from the most recent combat (player-facing). */
  combat_log: string[] | null;
  needs_hospital_recovery: boolean;
  /** Under the encounter prompt (from adventure `encounter_hint` or default). */
  encounter_hint: string;
  /** Fog-of-war floor plan; null when adventure has no player map layout. */
  player_map: PlayerMapView | null;
}

export type RuntimeOutcome =
  | { ok: true; view: GameView }
  | { ok: false; view: GameView; reason: string };