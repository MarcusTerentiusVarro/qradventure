import type { AdventurePackage } from "@qr-adventure/engine";
import { useUi } from "./clientUiSettings";

interface WelcomePageProps {
  pkg: AdventurePackage;
  onBegin: () => void;
  onBackToMenu: () => void;
}

export function WelcomePage({ pkg, onBegin, onBackToMenu }: WelcomePageProps) {
  const ui = useUi();
  const message =
    pkg.adventure.welcome_message?.trim() || ui.welcome.fallbackWelcome(pkg.adventure.title);

  return (
    <div className="app install-app">
      <main className="main install-main">
        <section className="panel room-panel">
          <h1>{pkg.adventure.title}</h1>
          <p className="room-text">{message}</p>
        </section>
        <button type="button" className="btn primary install-continue" onClick={onBegin}>
          {ui.welcome.begin}
        </button>
        <button type="button" className="btn ghost" onClick={onBackToMenu}>
          {ui.welcome.back}
        </button>
      </main>
    </div>
  );
}