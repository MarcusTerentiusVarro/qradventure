export { parseAdventurePackage } from "./parse.js";
export {
  KNOWN_CARD_THEME_PACKS,
  DEFAULT_CARD_THEME_PACK,
  isKnownCardThemePack,
  cardThemeLayoutHref,
  cardThemeAppearanceHref,
} from "./cardThemePacks.js";
export {
  DESIGN_CANVAS_HEIGHT,
  DESIGN_CANVAS_WIDTH,
  canvasCenterToNormalized,
  getDesignCanvasPosition,
  getDesignLayoutNode,
  isDesignNodeId,
  normalizeDesignDocument,
  packageHasDesignLayout,
  parseDesignNodeId,
} from "./design.js";
export { resolveQrPayload } from "./qr.js";
export type { QrResolution } from "./qr.js";
export {
  validateAdventurePackage,
  assertValidAdventurePackage,
  validateSaveSlot,
  assertValidSaveSlot,
  AdventureValidationError,
} from "./validate.js";
export {
  parseStoredSaveJson,
  upgradeLegacySaveSlot,
  createNewSaveMetadata,
} from "./save-slot.js";
export type { ValidationIssue, ValidationResult, ValidationSeverity } from "./validate.js";
export { evaluateCondition, isAccessible } from "./conditions.js";
export { createInitialState, cloneState, executeEvent, executeEvents, MAX_HP } from "./events.js";
export { syncTimerStates, startTimerInstance } from "./timers.js";
export { processTimerExpirations } from "./timer-processing.js";
export { resolveCombat, computeEffectiveCombatStats, findMonster } from "./combat.js";
export { runCombatEncounter } from "./combat-runner.js";
export {
  computeTimerExpiresAt,
  formatTimerTimeForPlayer,
  roundInstantToNearestMinute,
} from "./timer-schedule.js";
export {
  GameRuntime,
  resolveObjectDescription,
  resolveRoomDescription,
} from "./runtime.js";
export { resolveDescriptionVariants } from "./descriptions.js";
export { resolveEncounterHint } from "./encounter-copy.js";
export {
  buildPlayerMapView,
  normalizeDiscoveredRooms,
  normalizeScannedObjects,
  packageHasRoomGeo,
  playerMapAvailable,
  recordMapDiscovery,
  recordObjectScan,
  roomHasPendingObjectQr,
} from "./player-map.js";
export { PLAYER_MAP_CONFIG } from "./player-map-config.js";
export { collectPackageImageRefs } from "./package-image-refs.js";
export type {
  PlayerMapFloorView,
  PlayerMapMarkerRole,
  PlayerMapMarkerView,
  PlayerMapGeoMarkerView,
  PlayerMapPassageView,
  PlayerMapView,
} from "./types.js";
export {
  objectBlockedByRoomMonster,
  objectHasInteractionGate,
  objectInteractionGateConditions,
  objectInteractionGateOpen,
  resolveObjectMonsterBlockedMessage,
  resolveObjectScanDescription,
  roomsHostingObject,
} from "./object-gate.js";
export { getRoomMonsterBlockingAccess } from "./room-encounter.js";
export type {
  AdventurePackage,
  DesignDocument,
  DesignFloor,
  DesignLayout,
  DesignLayoutLink,
  DesignLayoutNode,
  GameView,
  RuntimeOutcome,
  SaveSlot,
  StateStore,
} from "./types.js";