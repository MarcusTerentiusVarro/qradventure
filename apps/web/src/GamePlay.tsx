import {
  formatTimerTimeForPlayer,
  GameRuntime,
  resolveQrPayload,
  validateAdventurePackage,
  type GameView,
} from "@qr-adventure/engine";
import { useAdventureSceneImage } from "./useAdventureSceneImage";
import { resolveInstallCodeToAdventureId } from "./adventureCatalog";
import { normalizeQrPayload } from "./qrPayload";
import type { QrScanOutcome } from "./QrScanner";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { PlayGameMenuModal } from "./components/PlayGameMenuModal";
import { PlayerHelpModal } from "./components/PlayerHelpModal";
import { PlayerMapPanel } from "./components/PlayerMapPanel";
import {
  IconStatDamage,
  IconStatHp,
  IconStatScore,
  PlayStatItem,
} from "./components/PlayStatIcons";
import {
  IconHelp,
  IconInventorySack,
  IconMap,
  IconMenu,
  PlayToolbarIconButton,
} from "./components/PlayToolbarIcons";
import { QrScanner } from "./QrScanner";
import { writeSave } from "./save";
import { useClientDeveloperMode } from "./clientDeveloperMode";
import { useClientUiSettings, useUi } from "./clientUiSettings";
import { timerStateLabel } from "./uiStrings";

interface GamePlayProps {
  runtime: GameRuntime;
  initialView: GameView;
  onBackToMenu: () => void;
  onResetSave: () => void;
}

function persist(rt: GameRuntime) {
  writeSave(rt.toSaveSlot());
}

export function GamePlay({ runtime, initialView, onBackToMenu, onResetSave }: GamePlayProps) {
  const ui = useUi();
  const { locale, manualQrEntry } = useClientUiSettings();
  const { developerMode } = useClientDeveloperMode();
  const packageValidation = useMemo(
    () => validateAdventurePackage(runtime.getPackage()),
    [runtime],
  );
  const [view, setView] = useState(initialView);
  const [simOpen, setSimOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [gameMenuOpen, setGameMenuOpen] = useState(false);
  const [puzzleAnswer, setPuzzleAnswer] = useState("");

  const inventoryEntries = useMemo(() => {
    const pkg = runtime.getPackage();
    return view.inventory.map((entry) => {
      const def = pkg.items.find((i) => i.id === entry.id);
      const mods: string[] = [];
      if (typeof def?.modifiers?.damage === "number" && def.modifiers.damage > 0) {
        mods.push(ui.play.modifierDamage(def.modifiers.damage));
      }
      if (typeof def?.modifiers?.hp === "number" && def.modifiers.hp > 0) {
        mods.push(ui.play.modifierHp(def.modifiers.hp));
      }
      return {
        id: entry.id,
        title: entry.title,
        description: def?.description?.trim() || null,
        modifiersLabel: mods.length > 0 ? mods.join(" · ") : null,
      };
    });
  }, [runtime, view.inventory]);

  useEffect(() => {
    setPuzzleAnswer("");
  }, [
    view.puzzle_prompt?.id,
    view.room_id,
    view.focused_object?.id,
    view.puzzle_prompt?.accepts_input,
  ]);

  const adventureId = runtime.getPackage().adventure.id;
  const sceneImageUrl = useAdventureSceneImage(adventureId, view.scene_image);

  const sceneImageAlt = useMemo(() => {
    if (view.scene === "object" && view.focused_object) {
      return view.focused_object.title;
    }
    if (view.room_title) {
      return view.room_title;
    }
    return view.adventure_title;
  }, [view.adventure_title, view.focused_object, view.room_title, view.scene]);

  const applyOutcome = useCallback(
    (fn: () => { ok: boolean; view: GameView }) => {
      const result = fn();
      setView(result.view);
      persist(runtime);
      return result;
    },
    [runtime],
  );

  const processQrPayload = useCallback(
    (raw: string): QrScanOutcome => {
      const pkg = runtime.getPackage();
      const payload = normalizeQrPayload(pkg, raw);
      const resolved = resolveQrPayload(pkg, payload);
      if (resolved?.type === "adventure") {
        const installId = resolveInstallCodeToAdventureId(payload.trim());
        return {
          accept: false,
          message: installId ? ui.play.alreadyInstalled : ui.play.unknownInstallCode,
        };
      }
      const result = runtime.handleQrPayload(payload);
      setView(result.view);
      persist(runtime);
      return {
        accept: result.ok,
        message: result.ok ? undefined : result.reason,
      };
    },
    [runtime],
  );

  const handleQr = useCallback(
    (payload: string) => {
      setScanOpen(false);
      setSimOpen(false);
      processQrPayload(payload);
    },
    [processQrPayload],
  );

  const handleScannerScan = useCallback(
    (payload: string): QrScanOutcome => {
      const outcome = processQrPayload(payload);
      if (outcome.accept) {
        setScanOpen(false);
      }
      return outcome;
    },
    [processQrPayload],
  );

  const handlePuzzleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const puzzleId = view.puzzle_prompt?.id;
      if (!puzzleId) {
        return;
      }
      applyOutcome(() => runtime.submitPuzzleAnswer(puzzleId, puzzleAnswer));
      setPuzzleAnswer("");
    },
    [applyOutcome, puzzleAnswer, runtime, view.puzzle_prompt?.id],
  );

  return (
    <div className="app">
      <header className="top-bar top-bar--play">
        <div className="top-bar-title-row">
          <div className="title-wrap">
            <h1>{view.adventure_title}</h1>
            {developerMode ? (
              <span className="badge">{runtime.getPackage().adventure.id}</span>
            ) : null}
          </div>
        </div>
        <div className="top-bar-stats-row">
          <div className="stats play-stats">
            <PlayStatItem label={ui.play.hp} value={view.hp} icon={<IconStatHp />} />
            <PlayStatItem label={ui.play.damage} value={view.damage} icon={<IconStatDamage />} />
            <PlayStatItem label={ui.play.score} value={view.score} icon={<IconStatScore />} />
          </div>
        </div>
        <div className="top-bar-play-actions">
          <PlayToolbarIconButton
            label={ui.play.inventoryAria(view.inventory.length)}
            onClick={() => setInventoryOpen(true)}
            badge={view.inventory.length}
          >
            <IconInventorySack />
          </PlayToolbarIconButton>
          <PlayToolbarIconButton
            label={view.player_map ? ui.play.mapAria : ui.play.mapUnavailable}
            onClick={() => setMapOpen(true)}
            disabled={!view.player_map}
          >
            <IconMap />
          </PlayToolbarIconButton>
          <PlayToolbarIconButton label={ui.help.open} onClick={() => setHelpOpen(true)}>
            <IconHelp />
          </PlayToolbarIconButton>
          <PlayToolbarIconButton label={ui.play.menu} onClick={() => setGameMenuOpen(true)}>
            <IconMenu />
          </PlayToolbarIconButton>
        </div>
      </header>

      <main className="main">
        {view.is_complete && view.end_message ? (
          <section className="panel ending-panel" aria-live="polite">
            <p className="room-text">{view.end_message}</p>
          </section>
        ) : null}

        {view.status_message ? (
          <section className="panel status-panel" aria-live="polite">
            <p>{view.status_message}</p>
          </section>
        ) : null}

        {sceneImageUrl ? (
          <figure className="scene-image-panel">
            <img className="scene-image" src={sceneImageUrl} alt={sceneImageAlt} />
          </figure>
        ) : null}

        {view.scene === "object" && view.focused_object ? (
          <section className="panel room-panel">
            <h2 className="entity-title">{view.focused_object.title}</h2>
            <p className="room-text">{view.focused_object.description}</p>
          </section>
        ) : null}

        {view.scene === "encounter" && view.pending_encounter ? (
          <section className="panel room-panel">
            <h2>{view.pending_encounter.room_title}</h2>
            <p className="room-text">{view.pending_encounter.room_description}</p>
            <p className="room-text encounter-foe">{view.pending_encounter.monster_presence}</p>
            <p className="muted-inline">{view.encounter_hint}</p>
          </section>
        ) : null}

        {view.scene === "room" ? (
          <section className="panel room-panel">
            <h2>{view.room_title}</h2>
            <p className="room-text">{view.room_description}</p>
          </section>
        ) : null}

        {view.puzzle_prompt?.accepts_input ? (
          <section className="panel puzzle-panel" aria-label={ui.play.yourAnswer}>
            <form className="puzzle-form" onSubmit={handlePuzzleSubmit}>
              <label className="puzzle-label" htmlFor="puzzle-answer">
                {ui.play.yourAnswer}
              </label>
              <input
                id="puzzle-answer"
                className="puzzle-input"
                type="text"
                value={puzzleAnswer}
                onChange={(event) => setPuzzleAnswer(event.target.value)}
                autoComplete="off"
                enterKeyHint="done"
              />
              <button type="submit" className="btn primary puzzle-submit">
                {ui.play.submit}
              </button>
            </form>
          </section>
        ) : null}

        {view.combat_log?.length ? (
          <section className="panel room-panel">
            <h2>{ui.play.battle}</h2>
            <ul className="flag-list">
              {view.combat_log.map((line, index) => (
                <li key={`${index}-${line}`}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {view.scene === "nowhere" ? (
          <section
            className={`panel room-panel${view.needs_hospital_recovery ? "" : " muted"}`}
          >
            {view.needs_hospital_recovery ? (
              <>
                <h2>{view.room_title ?? ui.play.outOfAction}</h2>
                <p className="room-text">{view.room_description}</p>
              </>
            ) : (
              <>
                <h2>{ui.play.readyTitle}</h2>
                <p className="room-text">
                  {developerMode ? ui.play.readyBodyDev : ui.play.readyBodyPlayer}
                </p>
              </>
            )}
          </section>
        ) : null}

        {developerMode ? (
          <section className="panel dev-panel dev-panel-grid" aria-label={ui.play.devOnly}>
            <p className="dev-panel-label">{ui.play.devOnly}</p>
            <div className="dev-span-all">
              <h3>{ui.play.validationTitle}</h3>
              <p className="muted-inline">
                {packageValidation.valid
                  ? ui.play.validationPassed(packageValidation.issues.length)
                  : ui.play.validationFailed(packageValidation.issues.length)}
              </p>
              <p className="muted-inline">
                {ui.play.installedVersion}{" "}
                <code>{runtime.getPackage().adventure.version}</code>
              </p>
            </div>
            <div>
              <h3>{ui.play.objectsInArea}</h3>
              {view.dev_room_objects.length === 0 ? (
                <p className="muted-inline">{ui.play.none}</p>
              ) : (
                <ul className="object-name-list">
                  {view.dev_room_objects.map((obj) => (
                    <li key={obj.id}>{obj.title}</li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3>{ui.play.timers}</h3>
              {view.dev_timers.length === 0 ? (
                <p className="muted-inline">{ui.play.none}</p>
              ) : (
                <ul className="flag-list">
                  {view.dev_timers.map((t) => (
                    <li key={t.id}>
                      <code>{t.id}</code> — {timerStateLabel(locale, t.state)}
                      <span className="muted-inline">
                        {" "}
                        {ui.play.timerUntil(formatTimerTimeForPlayer(t.expires_at))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3>{ui.play.flagsDebug}</h3>
              {Object.keys(view.flags).length === 0 ? (
                <p className="muted-inline">{ui.play.none}</p>
              ) : (
                <ul className="flag-list">
                  {Object.entries(view.flags).map(([k, v]) => (
                    <li key={k}>
                      <code>{k}</code> = {v ? "true" : "false"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : null}
      </main>

      <footer
        className={`action-bar${developerMode ? "" : " action-bar-player"}`}
      >
        {view.pending_encounter ? (
          <button
            type="button"
            className="btn primary"
            onClick={() => applyOutcome(() => runtime.confirmEncounterFight())}
          >
            {ui.play.fight}
          </button>
        ) : null}
        {developerMode ? (
          <button type="button" className="btn" onClick={() => setSimOpen(true)}>
            {ui.play.simulateScan}
          </button>
        ) : null}
        <button type="button" className="btn primary" onClick={() => setScanOpen(true)}>
          {ui.play.scanQr}
        </button>
        {developerMode ? (
          <button type="button" className="btn ghost" onClick={onResetSave}>
            {ui.play.resetSave}
          </button>
        ) : null}
      </footer>

      {mapOpen && view.player_map ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={ui.play.mapTitle}>
          <div className="modal modal-wide">
            <header className="modal-header">
              <h2>{ui.play.mapTitle}</h2>
              <button type="button" className="btn ghost" onClick={() => setMapOpen(false)}>
                {ui.play.close}
              </button>
            </header>
            <p className="player-map-lead">{ui.play.mapLead}</p>
            <PlayerMapPanel
              adventureId={adventureId}
              map={view.player_map}
              floorLabel={ui.play.mapFloor}
            />
          </div>
        </div>
      ) : null}

      {inventoryOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={ui.play.inventory}>
          <div className="modal">
            <header className="modal-header">
              <h2>{ui.play.inventory}</h2>
              <button
                type="button"
                className="btn ghost"
                onClick={() => setInventoryOpen(false)}
              >
                {ui.play.close}
              </button>
            </header>
            <h3 className="inventory-sheet-label">{ui.play.carriedItems}</h3>
            <div className="inventory-sheet">
              <ul className="inventory-list" aria-label={ui.play.carriedItems}>
                {inventoryEntries.map((item) => (
                  <li key={item.id} className="inventory-item">
                    <p className="inventory-item-title">{item.title}</p>
                    {item.description ? (
                      <p className="inventory-item-desc">{item.description}</p>
                    ) : null}
                    {item.modifiersLabel ? (
                      <p className="inventory-item-mods">{item.modifiersLabel}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {simOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <header className="modal-header">
              <h2>{ui.play.simulateScan}</h2>
              <button type="button" className="btn ghost" onClick={() => setSimOpen(false)}>
                {ui.play.close}
              </button>
            </header>
            <ul className="sim-list">
              {view.qr_codes.map((qr) => (
                <li key={qr.code}>
                  <button type="button" className="sim-item" onClick={() => handleQr(qr.code)}>
                    <span className="sim-label">{qr.label}</span>
                    <code>{qr.code}</code>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {scanOpen ? (
        <QrScanner
          allowManualEntry={developerMode || manualQrEntry}
          onScan={handleScannerScan}
          onClose={() => setScanOpen(false)}
        />
      ) : null}

      {helpOpen ? <PlayerHelpModal onClose={() => setHelpOpen(false)} /> : null}

      {gameMenuOpen ? (
        <PlayGameMenuModal
          onClose={() => setGameMenuOpen(false)}
          onLeaveToMainMenu={onBackToMenu}
        />
      ) : null}
    </div>
  );
}