import {
  AdventureValidationError,
  GameRuntime,
  parseAdventurePackage,
  validateAdventurePackage,
  type GameView,
} from "@qr-adventure/engine";
import { useCallback, useMemo, useState } from "react";
import adventureYaml from "../../../adventures/poc/adventure.yaml?raw";
import { QrScanner } from "./QrScanner";
import { clearSave, loadSave, writeSave } from "./save";
import "./app.css";

function persist(rt: GameRuntime, view: GameView) {
  writeSave({ ...rt.toSaveSlot(), status_message: view.status_message });
}

type Boot =
  | { ok: true; runtime: GameRuntime; initialView: GameView }
  | { ok: false; issues: string[] };

function bootstrap(): Boot {
  try {
    const pkg = parseAdventurePackage(adventureYaml);
    validateAdventurePackage(pkg);
    const saved = loadSave();
    const runtime =
      saved?.adventure_id === pkg.adventure.id
        ? new GameRuntime(pkg, saved)
        : new GameRuntime(pkg);
    return { ok: true, runtime, initialView: runtime.buildView() };
  } catch (err) {
    const issues =
      err instanceof AdventureValidationError
        ? err.issues
        : [err instanceof Error ? err.message : "Failed to load adventure."];
    return { ok: false, issues };
  }
}

export default function App() {
  const boot = useMemo(() => bootstrap(), []);

  if (!boot.ok) {
    return (
      <div className="app">
        <main className="main">
          <section className="panel status-panel">
            <h2>Adventure package error</h2>
            <ul className="error-list">
              {boot.issues.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    );
  }

  const { runtime } = boot;
  const [view, setView] = useState(boot.initialView);
  const [simOpen, setSimOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);

  const apply = useCallback(
    (fn: () => { ok: boolean; view: GameView }) => {
      const result = fn();
      setView(result.view);
      persist(runtime, result.view);
      return result;
    },
    [runtime],
  );

  const handleQr = useCallback(
    (payload: string) => {
      setScanOpen(false);
      setSimOpen(false);
      apply(() => runtime.handleQrPayload(payload));
    },
    [apply, runtime],
  );

  const handleReset = () => {
    if (!confirm("Clear saved progress for this adventure?")) {
      return;
    }
    clearSave();
    const next = runtime.reset();
    setView(next);
    writeSave({ ...runtime.toSaveSlot(), status_message: next.status_message });
  };

  return (
    <div className="app">
      <header className="top-bar">
        <div className="title-wrap">
          <h1>{view.adventure_title}</h1>
          <span className="badge">POC</span>
        </div>
        <div className="stats">
          <span>HP {view.hp}</span>
          <span>Score {view.score}</span>
        </div>
      </header>

      <main className="main">
        <section className="panel status-panel" aria-live="polite">
          <p>{view.status_message}</p>
        </section>

        {view.room_title ? (
          <section className="panel room-panel">
            <h2>{view.room_title}</h2>
            <p className="room-text">{view.room_description}</p>
          </section>
        ) : (
          <section className="panel room-panel muted">
            <h2>Nowhere yet</h2>
            <p className="room-text">
              Simulate or scan the <strong>Courtyard</strong> QR (<code>POC-ENTRANCE</code>)
              to start.
            </p>
          </section>
        )}

        <section className="panel">
          <h3>Objects here</h3>
          {view.objects.length === 0 ? (
            <p className="muted-inline">None visible in this room.</p>
          ) : (
            <ul className="object-list">
              {view.objects.map((obj) => (
                <li key={obj.id}>
                  <button
                    type="button"
                    className="object-card"
                    disabled={!obj.accessible}
                    onClick={() => apply(() => runtime.interactObject(obj.id))}
                  >
                    <strong>{obj.title}</strong>
                    <span>{obj.description}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel two-col">
          <div>
            <h3>Inventory</h3>
            {view.inventory.length === 0 ? (
              <p className="muted-inline">Empty</p>
            ) : (
              <ul className="chip-list">
                {view.inventory.map((item) => (
                  <li key={item.id} className="chip">
                    {item.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3>Flags (debug)</h3>
            {Object.keys(view.flags).length === 0 ? (
              <p className="muted-inline">None</p>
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
      </main>

      <footer className="action-bar">
        <button type="button" className="btn primary" onClick={() => setSimOpen(true)}>
          Simulate scan
        </button>
        <button type="button" className="btn" onClick={() => setScanOpen(true)}>
          Scan QR
        </button>
        <button type="button" className="btn ghost" onClick={handleReset}>
          Reset save
        </button>
      </footer>

      {simOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <header className="modal-header">
              <h2>Simulate scan</h2>
              <button type="button" className="btn ghost" onClick={() => setSimOpen(false)}>
                Close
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
              <li>
                <button
                  type="button"
                  className="sim-item"
                  onClick={() => handleQr("engine://room/entrance")}
                >
                  <span className="sim-label">URI form (entrance)</span>
                  <code>engine://room/entrance</code>
                </button>
              </li>
            </ul>
          </div>
        </div>
      ) : null}

      {scanOpen ? <QrScanner onScan={handleQr} onClose={() => setScanOpen(false)} /> : null}
    </div>
  );
}