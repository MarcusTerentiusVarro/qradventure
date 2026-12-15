import {
  DEFAULT_CARD_THEME_PACK,
  formatTimerTimeForPlayer,
  GameRuntime,
  isKnownCardThemePack,
  resolveQrPayload,
  validateAdventurePackage,
  type GameView,
} from "@qr-adventure/engine";
import { useAdventureSceneImage } from "./useAdventureSceneImage";
import { normalizeQrPayload } from "./qrPayload";
import type { QrScanOutcome } from "./QrScanner";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { PlayGameMenuModal } from "./components/PlayGameMenuModal";
import { PlayerHelpModal } from "./components/PlayerHelpModal";
import { PlayerInventoryModal } from "./components/PlayerInventoryModal";
import { PlayerMapModal } from "./components/PlayerMapModal";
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
import { buildCardPlayCopy } from "./playCardCopy";
import { timerStateLabel } from "./uiStrings";
import { useCardThemePack } from "./useCardThemePack";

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

  const adventureMeta = runtime.getPackage().adventure;
  const adventureId = adventureMeta.id;
  const themePack = isKnownCardThemePack(adventureMeta.themes)
    ? adventureMeta.themes!
    : DEFAULT_CARD_THEME_PACK;
  const { ready: themeReady, error: themeError, decor: themeDecor } = useCardThemePack(themePack);
  const sceneImageUrl = useAdventureSceneImage(adventureId, view.scene_image);

  const cardCopy = useMemo(() => {
    const base = buildCardPlayCopy(view, ui.play, developerMode);
    const blocks = [...base.blocks];
    if (view.status_message?.trim()) {
      blocks.unshift({ text: view.status_message });
    }
    if (view.combat_log?.length) {
      blocks.push({ text: ui.play.battle, muted: true });
      for (const line of view.combat_log) {
        blocks.push({ text: line });
      }
    }
    return { ...base, blocks };
  }, [developerMode, ui.play, view]);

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
        return {
          accept: false,
          message: ui.play.adventureQrUseApp,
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
    <>
      <div className="play-stage">
        {!themeReady ? (
          <p className="play-stage-loading" role="status">
            {themeError ?? ui.app.loading}
          </p>
        ) : (
          <article
            className="game-card"
            data-kind={cardCopy.kind}
            aria-labelledby="card-ribbon"
          >
            <div className="game-card__inner">
              <header className="card-header">
                {themeDecor.header ? (
                  <img
                    className="card-header__bg"
                    src={themeDecor.header}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    width={366}
                    height={72}
                  />
                ) : null}
                <div className="card-header__foreground">
                  <div className="card-header__main">
                    <p className="card-adventure">
                      {view.adventure_title}
                      {developerMode ? (
                        <span className="card-adventure-id"> · {adventureId}</span>
                      ) : null}
                    </p>
                    <ul className="card-stats" aria-label={ui.play.hp}>
                      <li>
                        <span className="stat-heart" aria-hidden="true">
                          ♥
                        </span>{" "}
                        {view.hp}
                      </li>
                      <li>
                        <span aria-hidden="true">⚔</span> {view.damage}
                      </li>
                      <li>
                        <span aria-hidden="true">★</span> {view.score}
                      </li>
                    </ul>
                  </div>
                  <div className="card-tools">
                    <PlayToolbarIconButton
                      variant="card"
                      label={ui.play.inventoryAria(view.inventory.length)}
                      onClick={() => setInventoryOpen(true)}
                      badge={view.inventory.length}
                    >
                      <IconInventorySack />
                    </PlayToolbarIconButton>
                    <PlayToolbarIconButton
                      variant="card"
                      label={view.player_map ? ui.play.mapAria : ui.play.mapUnavailable}
                      onClick={() => setMapOpen(true)}
                      disabled={!view.player_map}
                    >
                      <IconMap />
                    </PlayToolbarIconButton>
                    <PlayToolbarIconButton
                      variant="card"
                      label={ui.help.open}
                      onClick={() => setHelpOpen(true)}
                    >
                      <IconHelp />
                    </PlayToolbarIconButton>
                    <PlayToolbarIconButton
                      variant="card"
                      label={ui.play.menu}
                      onClick={() => setGameMenuOpen(true)}
                    >
                      <IconMenu />
                    </PlayToolbarIconButton>
                  </div>
                </div>
              </header>

              {sceneImageUrl ? (
                <div className="card-art-band">
                  <figure className="card-art">
                    <div className="card-art__frame">
                      <img src={sceneImageUrl} alt={sceneImageAlt} />
                    </div>
                  </figure>
                  <div className="card-ribbon-wrap">
                    <p className="card-ribbon" id="card-ribbon">
                      {themeDecor.ribbon ? (
                        <img
                          className="card-ribbon__bg"
                          src={themeDecor.ribbon}
                          alt=""
                          aria-hidden="true"
                          decoding="async"
                          width={374}
                          height={40}
                        />
                      ) : null}
                      <span className="card-ribbon__text">{cardCopy.ribbonTitle}</span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="card-ribbon-wrap card-ribbon-wrap--solo">
                  <p className="card-ribbon" id="card-ribbon">
                    {themeDecor.ribbon ? (
                      <img
                        className="card-ribbon__bg"
                        src={themeDecor.ribbon}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        width={374}
                        height={40}
                      />
                    ) : null}
                    <span className="card-ribbon__text">{cardCopy.ribbonTitle}</span>
                  </p>
                </div>
              )}

              <div className="card-textbox">
                <div className="card-description" role="region" aria-live="polite">
                  {cardCopy.blocks.map((block, index) => (
                    <p
                      key={`${index}-${block.text.slice(0, 24)}`}
                      className={
                        block.foe ? "foe" : block.muted ? "card-description-muted" : undefined
                      }
                    >
                      {block.text}
                    </p>
                  ))}
                </div>
                {view.puzzle_prompt?.accepts_input ? (
                  <form
                    className="puzzle-form card-puzzle-form"
                    onSubmit={handlePuzzleSubmit}
                    aria-label={ui.play.yourAnswer}
                  >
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
                    <button type="submit" className="btn btn-cta primary puzzle-submit">
                      {ui.play.submit}
                    </button>
                  </form>
                ) : null}
              </div>

              <div className="card-actions">
                {view.pending_encounter ? (
                  <button
                    type="button"
                    className="btn btn-cta fight"
                    onClick={() => applyOutcome(() => runtime.confirmEncounterFight())}
                  >
                    {ui.play.fight}
                  </button>
                ) : null}
                {developerMode ? (
                  <button type="button" className="btn btn-cta" onClick={() => setSimOpen(true)}>
                    {ui.play.simulateScan}
                  </button>
                ) : null}
                <button type="button" className="btn btn-cta primary" onClick={() => setScanOpen(true)}>
                  {ui.play.scanQr}
                </button>
                {developerMode ? (
                  <button type="button" className="btn ghost card-actions-dev" onClick={onResetSave}>
                    {ui.play.resetSave}
                  </button>
                ) : null}
              </div>
            </div>
          </article>
        )}
      </div>

      {developerMode ? (
        <div className="play-extras">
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
                {themePack ? (
                  <>
                    {" "}
                    · themes: <code>{themePack}</code>
                  </>
                ) : null}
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
        </div>
      ) : null}

      {mapOpen && view.player_map ? (
        <PlayerMapModal
          adventureId={adventureId}
          map={view.player_map}
          onClose={() => setMapOpen(false)}
        />
      ) : null}

      {inventoryOpen ? (
        <PlayerInventoryModal
          title={ui.play.inventory}
          carriedItemsLabel={ui.play.carriedItems}
          closeLabel={ui.play.close}
          entries={inventoryEntries}
          onClose={() => setInventoryOpen(false)}
        />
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
    </>
  );
}