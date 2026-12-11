import { getPlayerGuide } from "../locales/index.js";
import { useClientUiSettings } from "../clientUiSettings";

type Props = {
  onClose: () => void;
};

export function PlayerHelpModal({ onClose }: Props) {
  const { locale, ui } = useClientUiSettings();
  const guide = getPlayerGuide(locale);

  return (
    <div
      className="modal-backdrop modal-backdrop-top"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-help-title"
    >
      <div className="modal modal-wide player-help-modal">
        <header className="modal-header">
          <h2 id="player-help-title">{guide.title}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            {ui.help.close}
          </button>
        </header>
        <div className="player-help-body">
          {guide.sections.map((section) => (
            <section key={section.title} className="player-help-section">
              <h3 className="player-help-section-title">{section.title}</h3>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="player-help-paragraph">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}