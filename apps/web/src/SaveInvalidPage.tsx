import type { ValidationIssue } from "@qr-adventure/engine";
import { useUi } from "./clientUiSettings";
import { LanguageSelector } from "./components/LanguageSelector";

type Props = {
  issues: ValidationIssue[];
  onClearSave: () => void;
  onReinstall: () => void;
};

export function SaveInvalidPage({ issues, onClearSave, onReinstall }: Props) {
  const ui = useUi();

  return (
    <div className="app">
      <main className="main">
        <section className="panel client-settings-panel">
          <LanguageSelector compact />
        </section>
        <section className="panel room-panel">
          <h2>{ui.saveInvalid.title}</h2>
          <p className="room-text">{ui.saveInvalid.body}</p>
          <ul className="flag-list">
            {issues.map((issue, index) => (
              <li key={`${issue.code}-${index}`}>
                <code>{issue.code}</code> — {issue.message}
              </li>
            ))}
          </ul>
          <div className="install-actions">
            <button type="button" className="btn primary" onClick={onClearSave}>
              {ui.saveInvalid.clearSave}
            </button>
            <button type="button" className="btn" onClick={onReinstall}>
              {ui.saveInvalid.chooseAdventure}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}