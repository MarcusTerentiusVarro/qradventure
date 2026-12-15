import { getPlayerGuide } from "../locales/index.js";
import { useClientUiSettings } from "../clientUiSettings";
import { PlayCardModalShell } from "./PlayCardModalShell";

type Props = {
  onClose: () => void;
};

export function PlayerHelpModal({ onClose }: Props) {
  const { locale, ui } = useClientUiSettings();
  const guide = getPlayerGuide(locale);

  return (
    <PlayCardModalShell
      title={guide.title}
      titleId="player-help-title"
      onClose={onClose}
      closeLabel={ui.help.close}
      wide
      align="top"
      bodyClassName="play-card-modal__body--textbox"
    >
      <div className="player-help-body player-help-modal">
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
    </PlayCardModalShell>
  );
}