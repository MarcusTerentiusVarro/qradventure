import { useClientDeveloperMode } from "../clientDeveloperMode";
import { useUi } from "../clientUiSettings";

export function ClientDeveloperModeToggle({ compact = false }: { compact?: boolean }) {
  const { developerMode, toggleDeveloperMode } = useClientDeveloperMode();
  const ui = useUi();

  return (
    <button
      type="button"
      className={`btn ghost client-dev-mode-toggle menu-setting-btn${compact ? " client-setting-toggle-compact" : ""}${developerMode ? " is-on" : ""}`}
      aria-pressed={developerMode}
      title={ui.menu.developerModeHint}
      onClick={toggleDeveloperMode}
    >
      {ui.menu.developerMode}
    </button>
  );
}