import { listLocales } from "../locales/index.js";
import { useClientUiSettings } from "../clientUiSettings";
import type { ClientLocale } from "../locales/index.js";

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, ui } = useClientUiSettings();
  const options = listLocales();

  return (
    <div
      className={`client-language-selector${compact ? " client-language-compact" : ""}`}
      aria-label={ui.settings.language}
    >
      {!compact ? <span className="client-language-label">{ui.settings.language}</span> : null}
      <select
        className="client-language-select"
        value={locale}
        onChange={(event) => setLocale(event.target.value as ClientLocale)}
        aria-label={ui.settings.language}
        title={options.find((o) => o.id === locale)?.label}
      >
        {options.map((opt) => (
          <option key={opt.id} value={opt.id} title={opt.label}>
            {opt.abbr}
          </option>
        ))}
      </select>
    </div>
  );
}