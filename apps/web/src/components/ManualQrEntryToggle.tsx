import { useClientUiSettings } from "../clientUiSettings";

export function ManualQrEntryToggle({ compact = false }: { compact?: boolean }) {
  const { manualQrEntry, toggleManualQrEntry, ui } = useClientUiSettings();

  return (
    <button
      type="button"
      className={`btn ghost client-setting-toggle menu-setting-btn${compact ? " client-setting-toggle-compact" : ""}${manualQrEntry ? " is-on" : ""}`}
      aria-pressed={manualQrEntry}
      title={ui.settings.manualQrHint}
      onClick={toggleManualQrEntry}
    >
      {ui.settings.manualQr}
    </button>
  );
}