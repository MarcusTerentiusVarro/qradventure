import type { InstallRecord } from "./install";
import type { SavePresence } from "./save";
import { useClientDeveloperMode } from "./clientDeveloperMode";
import { useUi } from "./clientUiSettings";
import { LanguageSelector } from "./components/LanguageSelector";

export type MenuAdventureRow = InstallRecord & {
  savePresence: SavePresence;
  isActive: boolean;
};

interface MenuScreenProps {
  adventures: MenuAdventureRow[];
  onPlay: (adventureId: string) => void;
  onDelete: (adventureId: string) => void;
  onInstallNew: () => void;
  onResetCurrent: () => void;
  canResetCurrent: boolean;
  /** Active adventure with a save — show bottom continue control. */
  continueAdventure?: { id: string; title: string } | null;
}

function saveLabel(presence: SavePresence, ui: ReturnType<typeof useUi>): string {
  switch (presence) {
    case "completed":
      return ui.menu.saveCompleted;
    case "in_progress":
      return ui.menu.saveInProgress;
    case "started":
      return ui.menu.saveOnDevice;
    default:
      return ui.menu.saveNone;
  }
}

export function MenuScreen({
  adventures,
  onPlay,
  onDelete,
  onInstallNew,
  onResetCurrent,
  canResetCurrent,
  continueAdventure,
}: MenuScreenProps) {
  const ui = useUi();

  return (
    <div className="app install-app menu-screen-app">
      <main className="main install-main menu-screen-main">
        <section className="panel menu-panel menu-intro-panel" aria-labelledby="menu-intro-heading">
          <h2 id="menu-intro-heading" className="install-section-title">
            {ui.menu.introTitle}
          </h2>
          <p className="room-text menu-intro-lead">{ui.menu.introText}</p>
          <div className="menu-settings-stack menu-settings-stack--language-only">
            <LanguageSelector />
          </div>
        </section>

        <section className="panel menu-panel menu-adventures-panel" aria-labelledby="menu-adventures-heading">
          <h2 id="menu-adventures-heading" className="install-section-title">
            {ui.menu.adventuresSection}
          </h2>
          <p className="room-text menu-adventures-lead">{ui.menu.subtitle}</p>
          {adventures.length === 0 ? (
            <p className="muted-inline">{ui.menu.empty}</p>
          ) : (
            <ul className="menu-adventure-list">
              {adventures.map((row) => {
                const title = row.title || row.adventure_id;
                return (
                  <li key={row.adventure_id} className="menu-adventure-item">
                    <AdventureRow
                      row={row}
                      title={title}
                      ui={ui}
                      onPlay={onPlay}
                      onDelete={onDelete}
                    />
                  </li>
                );
              })}
            </ul>
          )}

          <div className="menu-adventure-actions">
            <button type="button" className="btn primary install-continue" onClick={onInstallNew}>
              {ui.menu.installNew}
            </button>
            <button
              type="button"
              className="btn"
              disabled={!canResetCurrent}
              onClick={() => {
                if (confirm(ui.menu.resetCurrentConfirm)) {
                  onResetCurrent();
                }
              }}
            >
              {ui.menu.resetCurrent}
            </button>
          </div>
        </section>

        {continueAdventure ? (
          <div className="menu-continue-bar">
            <button
              type="button"
              className="btn primary install-continue menu-continue-btn"
              onClick={() => onPlay(continueAdventure.id)}
            >
              {ui.menu.continueAdventure}
              <span className="menu-continue-title">{continueAdventure.title}</span>
            </button>
          </div>
        ) : null}
      </main>

    </div>
  );
}

function AdventureRow({
  row,
  title,
  ui,
  onPlay,
  onDelete,
}: {
  row: MenuAdventureRow;
  title: string;
  ui: ReturnType<typeof useUi>;
  onPlay: (adventureId: string) => void;
  onDelete: (adventureId: string) => void;
}) {
  const { developerMode } = useClientDeveloperMode();

  return (
    <div className="menu-adventure-card">
      <div className="menu-adventure-head">
        <div>
          <h3 className="menu-adventure-title">
            {title}
            {row.isActive ? <span className="menu-active-badge">{ui.menu.currentBadge}</span> : null}
          </h3>
          {developerMode ? (
            <p className="muted-inline">
              v{row.package_version} · <code>{row.adventure_id}</code>
            </p>
          ) : (
            <p className="muted-inline">v{row.package_version}</p>
          )}
          <p className="menu-save-status">{saveLabel(row.savePresence, ui)}</p>
        </div>
        <div className="menu-adventure-buttons">
          <button type="button" className="btn primary" onClick={() => onPlay(row.adventure_id)}>
            {ui.menu.open}
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              if (confirm(ui.menu.deleteConfirm(title))) {
                onDelete(row.adventure_id);
              }
            }}
          >
            {ui.menu.delete}
          </button>
        </div>
      </div>
    </div>
  );
}