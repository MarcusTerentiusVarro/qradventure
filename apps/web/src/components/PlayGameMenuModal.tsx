import { useUi } from "../clientUiSettings";
import { ClientDeveloperModeToggle } from "./ClientDeveloperModeToggle";
import { LanguageSelector } from "./LanguageSelector";
import { ManualQrEntryToggle } from "./ManualQrEntryToggle";
import { PlayCardModalShell } from "./PlayCardModalShell";
import { ThemeSelector } from "./ThemeSelector";

type Props = {
  onClose: () => void;
  onLeaveToMainMenu: () => void;
};

export function PlayGameMenuModal({ onClose, onLeaveToMainMenu }: Props) {
  const ui = useUi();

  return (
    <PlayCardModalShell
      title={ui.settings.title}
      titleId="play-game-menu-title"
      onClose={onClose}
      closeLabel={ui.play.close}
      align="top"
    >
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
        className="btn play-game-menu-exit"
        onClick={() => {
          onClose();
          onLeaveToMainMenu();
        }}
      >
        {ui.app.backToMenu}
      </button>
    </PlayCardModalShell>
  );
}