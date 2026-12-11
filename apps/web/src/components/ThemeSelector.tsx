import { useClientUiSettings } from "../clientUiSettings";
import type { ThemePreference } from "../themePreference";

export function ThemeSelector({ compact = false }: { compact?: boolean }) {
  const { themePreference, setThemePreference, ui } = useClientUiSettings();

  return (
    <div
      className={`client-theme-selector${compact ? " client-theme-compact" : ""}`}
      aria-label={ui.settings.theme}
    >
      {!compact ? <span className="client-language-label">{ui.settings.theme}</span> : null}
      <select
        className="client-language-select client-theme-select"
        value={themePreference}
        onChange={(event) => setThemePreference(event.target.value as ThemePreference)}
        aria-label={ui.settings.theme}
      >
        <option value="light">{ui.settings.themeLight}</option>
        <option value="dark">{ui.settings.themeDark}</option>
        <option value="system">{ui.settings.themeSystem}</option>
      </select>
    </div>
  );
}