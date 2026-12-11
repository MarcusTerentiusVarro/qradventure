import { useStudioLocale, useStudioUi } from "../studioLocale";
import type { StudioLocale } from "../studioUi";

export function StudioLanguageSelector({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useStudioLocale();
  const ui = useStudioUi();

  const options: { id: StudioLocale; label: string }[] = [
    { id: "hu", label: ui.settings.languageHu },
    { id: "en", label: ui.settings.languageEn },
  ];

  return (
    <div
      className={`studio-language-selector${compact ? " studio-language-compact" : ""}`}
      role="group"
      aria-label={ui.settings.language}
    >
      {!compact ? <span className="studio-language-label">{ui.settings.language}</span> : null}
      <div className="studio-language-buttons">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`btn small${locale === opt.id ? " primary" : " ghost"}`}
            aria-pressed={locale === opt.id}
            onClick={() => setLocale(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}