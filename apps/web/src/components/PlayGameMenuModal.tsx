import { useUi } from "../clientUiSettings";
import { ClientDeveloperModeToggle } from "./ClientDeveloperModeToggle";
import { LanguageSelector } from "./LanguageSelector";
import { ThemeSelector } from "./ThemeSelector";
import { ManualQrEntryToggle } from "./ManualQrEntryToggle";

type Props = {
  onClose: () => void;
  onLeaveToMainMenu: () => void;
};

export function PlayGameMenuModal({ onClose, onLeaveToMainMenu }: Props) {
  const ui = useUi();

  return (
    <div
      className="modal-backdrop modal-backdrop-top"
      role="dialog"
      aria-modal="true"
      aria-labelledby="play-game-menu-title"
    >
      <div className="modal">
        <header className="modal-header">
          <h2 id="play-game-menu-title">{ui.settings.title}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            {ui.play.close}
          </button>
        </header>
        <div className="play-game-menu-stack">
          <div className="menu-settings-stack play-game-menu-preferences">
            <LanguageSelector />
            <ThemeSelector />
          </div>
          <ManualQrEntryToggle />
          <ClientDeveloperModeToggle />
        </div>
        <button
          type="button"
          className="btn ghost play-game-menu-exit"
          onClick={() => {
            onClose();
            onLeaveToMainMenu();
          }}
        >
          {ui.app.backToMenu}
        </button>
      </div>
    </div>
  );
}