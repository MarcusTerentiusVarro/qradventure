import {
  AdventurePackageLoadError,
  loadInstalledAdventurePackage,
  removeInstalledAdventurePackage,
} from "./adventureLoader";
import {
  GameRuntime,
  type AdventurePackage,
  type GameView,
  type ValidationIssue,
} from "@qr-adventure/engine";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { isKnownCatalogAdventure, resolveInstallOfferId } from "./adventureCatalog";
import { CatalogPicker } from "./CatalogPicker";
import { GamePlay } from "./GamePlay";
import { InstallPage } from "./InstallPage";
import {
  getActiveAdventureId,
  getInstallById,
  listInstalledAdventures,
  removeInstall,
  setActiveAdventureId,
  upsertInstall,
} from "./install";
import { MenuScreen, type MenuAdventureRow } from "./MenuScreen";
import { SaveInvalidPage } from "./SaveInvalidPage";
import { WelcomePage } from "./WelcomePage";
import { clearSave, getSavePresence, loadSaveForPackage, writeSave } from "./save";
import { ClientDeveloperModeProvider } from "./clientDeveloperMode";
import { ClientUiSettingsProvider, useClientUiSettings, useUi } from "./clientUiSettings";
import { getUi } from "./uiStrings";
import { ClientErrorBoundary } from "./components/ClientErrorBoundary";
import { LanguageSelector } from "./components/LanguageSelector";
import "./app.css";

type Phase = "welcome" | "play";
type Screen = "menu" | "catalog" | "welcome" | "play";

type SaveLoadFailure =
  | { kind: "invalid"; issues: ValidationIssue[] }
  | { kind: "corrupt" };

type SessionState = {
  runtime: GameRuntime;
  phase: Phase;
  playView: GameView | null;
  saveFailure: SaveLoadFailure | null;
};

function installVersionMismatchIssues(
  installedVersion: string,
  packageVersion: string,
  locale: "hu" | "en",
): ValidationIssue[] {
  return [
    {
      code: "INCOMPATIBLE_VERSION",
      message: getUi(locale).app.versionMismatch(installedVersion, packageVersion),
    },
  ];
}

function resumeInstalledAdventure(
  adventureId: string,
  pkg: AdventurePackage,
  locale: "hu" | "en",
): SessionState {
  const install = getInstallById(adventureId);
  if (install && install.package_version !== pkg.adventure.version) {
    return {
      runtime: new GameRuntime(pkg),
      phase: "welcome",
      playView: null,
      saveFailure: {
        kind: "invalid",
        issues: installVersionMismatchIssues(
          install.package_version,
          pkg.adventure.version,
          locale,
        ),
      },
    };
  }

  const loaded = loadSaveForPackage(pkg);
  if (loaded.status === "invalid") {
    return {
      runtime: new GameRuntime(pkg),
      phase: "welcome",
      playView: null,
      saveFailure: { kind: "invalid", issues: loaded.issues },
    };
  }
  if (loaded.status === "corrupt") {
    return {
      runtime: new GameRuntime(pkg),
      phase: "welcome",
      playView: null,
      saveFailure: { kind: "corrupt" },
    };
  }

  const runtime =
    loaded.status === "ok" ? new GameRuntime(pkg, loaded.slot) : new GameRuntime(pkg);
  const hasProgress =
    loaded.status === "ok" && loaded.slot.state.player_state.current_room != null;
  const phase: Phase = hasProgress ? "play" : "welcome";
  const playView = hasProgress ? runtime.buildView() : null;
  return { runtime, phase, playView, saveFailure: null };
}

function buildMenuRows(): MenuAdventureRow[] {
  const active = getActiveAdventureId();
  return listInstalledAdventures().map((record) => ({
    ...record,
    savePresence: getSavePresence(record.adventure_id, record.completion_flag),
    isActive: record.adventure_id === active,
  }));
}

function AppRoot() {
  const ui = useUi();
  const { locale } = useClientUiSettings();
  const [installOfferId, setInstallOfferId] = useState<string | null>(() => {
    const resolved = resolveInstallOfferId(
      new URLSearchParams(window.location.search).get("install"),
    );
    return resolved && isKnownCatalogAdventure(resolved) ? resolved : null;
  });

  const [screen, setScreen] = useState<Screen>("menu");
  const [menuEpoch, setMenuEpoch] = useState(0);
  const menuAdventures = useMemo(() => buildMenuRows(), [menuEpoch]);

  const [session, setSession] = useState<SessionState | null>(null);
  const [packageLoadError, setPackageLoadError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const refreshMenu = useCallback(() => {
    setMenuEpoch((n) => n + 1);
  }, []);

  const renderMenu = () => {
    const active = getActiveAdventureId();
    const canReset = Boolean(active && getSavePresence(active) !== "none");
    const activeRow = active
      ? menuAdventures.find((row) => row.adventure_id === active)
      : undefined;
    const continueAdventure =
      activeRow && activeRow.savePresence !== "none"
        ? { id: activeRow.adventure_id, title: activeRow.title || activeRow.adventure_id }
        : null;
    return (
      <MenuScreen
        adventures={menuAdventures}
        onPlay={(id) => void openAdventure(id)}
        onDelete={(id) => void handleDeleteAdventure(id)}
        onInstallNew={() => {
          setInstallOfferId(null);
          setScreen("catalog");
        }}
        onResetCurrent={handleResetCurrentAdventure}
        canResetCurrent={canReset}
        continueAdventure={continueAdventure}
      />
    );
  };

  const openAdventure = useCallback(
    async (adventureId: string) => {
      setPackageLoadError(null);
      setOpeningId(adventureId);
      setActiveAdventureId(adventureId);
      try {
        const pkg = await loadInstalledAdventurePackage(adventureId);
        const next = resumeInstalledAdventure(adventureId, pkg, locale);
        setSession(next);
        setScreen(next.phase);
      } catch (e) {
        setPackageLoadError(
          e instanceof AdventurePackageLoadError
            ? e.message
            : ui.app.loadPackageFailed,
        );
        setSession(null);
        setScreen("menu");
      } finally {
        setOpeningId(null);
        refreshMenu();
      }
    },
    [locale, refreshMenu, ui.app.loadPackageFailed],
  );

  const completeInstall = useCallback(
    (pkg: AdventurePackage) => {
      const adventureId = pkg.adventure.id;
      consumeInstallUrl();
      clearSave(adventureId);
      upsertInstall({
        adventure_id: adventureId,
        title: pkg.adventure.title,
        installed_at: new Date().toISOString(),
        package_version: pkg.adventure.version,
        completion_flag: pkg.adventure.completion_flag,
      });
      setActiveAdventureId(adventureId);
      const rt = new GameRuntime(pkg);
      setInstallOfferId(null);
      setPackageLoadError(null);
      setSession({
        runtime: rt,
        phase: "welcome",
        playView: null,
        saveFailure: null,
      });
      setScreen("welcome");
      refreshMenu();
    },
    [refreshMenu],
  );

  const beginAdventure = useCallback(() => {
    if (!session) {
      return;
    }
    const result = session.runtime.enterEntryRoom();
    setSession({
      ...session,
      phase: "play",
      playView: result.view,
    });
    writeSave(session.runtime.toSaveSlot());
    setScreen("play");
  }, [session]);

  const goToMenu = useCallback(() => {
    if (session?.runtime) {
      writeSave(session.runtime.toSaveSlot());
    }
    setSession(null);
    setScreen("menu");
    setPackageLoadError(null);
    refreshMenu();
  }, [refreshMenu, session]);

  const handleDeleteAdventure = useCallback(
    async (adventureId: string) => {
      clearSave(adventureId);
      removeInstall(adventureId);
      await removeInstalledAdventurePackage(adventureId);
      if (session?.runtime.getPackage().adventure.id === adventureId) {
        setSession(null);
        setScreen("menu");
      }
      refreshMenu();
    },
    [refreshMenu, session],
  );

  const handleResetCurrentAdventure = useCallback(() => {
    const adventureId = getActiveAdventureId();
    if (!adventureId) {
      return;
    }
    clearSave(adventureId);
    if (session?.runtime.getPackage().adventure.id === adventureId) {
      const pkg = session.runtime.getPackage();
      setSession({
        runtime: new GameRuntime(pkg),
        phase: "welcome",
        playView: null,
        saveFailure: null,
      });
      setScreen("welcome");
    }
    refreshMenu();
  }, [refreshMenu, session]);

  const handleClearSaveForSession = useCallback(async () => {
    if (!session) {
      return;
    }
    const adventureId = session.runtime.getPackage().adventure.id;
    clearSave(adventureId);
    const pkg = session.runtime.getPackage();
    setSession({
      runtime: new GameRuntime(pkg),
      phase: "welcome",
      playView: null,
      saveFailure: null,
    });
    setScreen("welcome");
    refreshMenu();
  }, [refreshMenu, session]);

  if (installOfferId) {
    return (
      <InstallPage
        adventureId={installOfferId}
        onInstalled={completeInstall}
        onBackToCatalog={() => {
          setInstallOfferId(null);
          setScreen("menu");
          refreshMenu();
        }}
      />
    );
  }

  if (openingId) {
    return (
      <div className="app">
        <header className="client-shell-bar">
          <LanguageSelector compact />
        </header>
        <main className="main">
          <section className="panel room-panel muted">
            <p className="room-text">{ui.app.loading}</p>
          </section>
        </main>
      </div>
    );
  }

  if (packageLoadError && screen === "menu") {
    return (
      <div className="app">
        <header className="client-shell-bar">
          <LanguageSelector compact />
        </header>
        <main className="main install-main">
          <section className="panel status-panel">
            <h2>{ui.app.packageUnavailable}</h2>
            <p className="error-text">{packageLoadError}</p>
            <button type="button" className="btn primary" onClick={() => setPackageLoadError(null)}>
              {ui.app.backToMenu}
            </button>
          </section>
        </main>
      </div>
    );
  }

  if (screen === "catalog") {
    return (
      <CatalogPicker
        onSelect={(id) => setInstallOfferId(id)}
        onBack={() => setScreen("menu")}
      />
    );
  }

  if (screen === "menu") {
    return renderMenu();
  }

  if (session?.saveFailure) {
    const issues =
      session.saveFailure.kind === "corrupt"
        ? [
            {
              code: "INVALID_SAVE",
              message: ui.saveInvalid.corruptMessage,
            },
          ]
        : session.saveFailure.issues;
    return (
      <SaveInvalidPage
        issues={issues}
        onClearSave={() => void handleClearSaveForSession()}
        onReinstall={goToMenu}
      />
    );
  }

  if (screen === "welcome" && session) {
    return (
      <WelcomePage
        pkg={session.runtime.getPackage()}
        onBegin={beginAdventure}
        onBackToMenu={goToMenu}
      />
    );
  }

  if (screen === "play" && session?.playView) {
    return (
      <GamePlay
        runtime={session.runtime}
        initialView={session.playView}
        onBackToMenu={goToMenu}
        onResetSave={() => {
          if (!confirm(ui.app.clearSaveConfirm)) {
            return;
          }
          const adventureId = session.runtime.getPackage().adventure.id;
          clearSave(adventureId);
          session.runtime.reset();
          setSession({
            ...session,
            phase: "welcome",
            playView: null,
            saveFailure: null,
          });
          setScreen("welcome");
          refreshMenu();
        }}
      />
    );
  }

  return renderMenu();
}

function AppErrorShell({ children }: { children: ReactNode }) {
  const ui = useUi();
  return (
    <ClientErrorBoundary
      title={ui.app.uiErrorTitle}
      message={ui.app.uiErrorMessage}
      reloadLabel={ui.app.uiErrorReload}
    >
      {children}
    </ClientErrorBoundary>
  );
}

export default function App() {
  return (
    <ClientUiSettingsProvider>
      <ClientDeveloperModeProvider>
        <AppErrorShell>
          <AppRoot />
        </AppErrorShell>
      </ClientDeveloperModeProvider>
    </ClientUiSettingsProvider>
  );
}

function consumeInstallUrl(): void {
  if (window.history.replaceState) {
    const url = new URL(window.location.href);
    if (url.searchParams.has("install")) {
      url.searchParams.delete("install");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  }
}