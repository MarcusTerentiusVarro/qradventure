import { validateAdventurePackage, type AdventurePackage } from "@qr-adventure/engine";
import { useEffect, useMemo, useState } from "react";
import { fetchAdventurePackageForInstall, persistAdventurePackage } from "./adventureLoader";
import { useUi } from "./clientUiSettings";
import { LanguageSelector } from "./components/LanguageSelector";
import { AdventureSummaryFacts } from "./components/AdventureSummaryFacts";
import { adventureCountsFromPackage } from "./adventurePackageSummary";

interface InstallPageProps {
  adventureId: string;
  onInstalled: (pkg: AdventurePackage) => void;
  onBackToCatalog?: () => void;
}

export function InstallPage({ adventureId, onInstalled, onBackToCatalog }: InstallPageProps) {
  const ui = useUi();
  const [pkg, setPkg] = useState<AdventurePackage | null>(null);
  const [packageYaml, setPackageYaml] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    setPkg(null);
    setPackageYaml(null);
    void (async () => {
      try {
        const fetched = await fetchAdventurePackageForInstall(adventureId);
        if (!cancelled) {
          setPkg(fetched.pkg);
          setPackageYaml(fetched.yaml);
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : ui.install.loadFailedGeneric);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adventureId, ui.install.loadFailedGeneric]);

  const validation = useMemo(() => {
    if (!pkg) {
      return null;
    }
    return validateAdventurePackage(pkg);
  }, [pkg]);

  const handleContinue = async () => {
    if (!acknowledged || downloading || !pkg || !packageYaml || !validation?.valid) {
      return;
    }
    setError(null);
    setDownloading(true);
    try {
      await persistAdventurePackage(pkg, packageYaml);
      onInstalled(pkg);
    } catch (e) {
      setError(e instanceof Error ? e.message : ui.install.downloadFailed);
      setDownloading(false);
    }
  };

  if (loadError) {
    return (
      <div className="app install-app">
        <main className="main install-main">
          <section className="panel client-settings-panel">
            <LanguageSelector />
          </section>
          <section className="panel status-panel">
            <h2>{ui.install.loadFailedTitle}</h2>
            <p className="error-text">{loadError}</p>
          </section>
        </main>
      </div>
    );
  }

  if (!pkg || !validation) {
    return (
      <div className="app install-app">
        <main className="main install-main">
          <section className="panel room-panel muted">
            <p className="room-text">{ui.install.preparing}</p>
          </section>
        </main>
      </div>
    );
  }

  const meta = pkg.adventure;

  return (
    <div className="app install-app">
      <main className="main install-main">
        <section className="panel client-settings-panel">
          <LanguageSelector />
        </section>
        <section className="panel room-panel">
          <AdventureSummaryFacts
            title={meta.title}
            language={meta.language}
            counts={adventureCountsFromPackage(pkg)}
          />
          {meta.description ? <p className="room-text install-description">{meta.description}</p> : null}
        </section>

        {meta.install_notice ? (
          <section className="panel">
            <h2 className="install-section-title">{ui.install.beforeBegin}</h2>
            <p className="room-text">{meta.install_notice}</p>
          </section>
        ) : null}

        <section className="panel install-ack">
          <label className="ack-label">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
            />
            {ui.install.acknowledge}
          </label>
        </section>

        {!validation.valid ? (
          <section className="panel status-panel">
            <h2 className="install-section-title">{ui.install.validationFailed}</h2>
            <ul className="error-list">
              {validation.issues.map((i) => (
                <li key={`${i.code}-${i.message}`}>
                  <code>{i.code}</code> {i.message}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {error ? <p className="error-text">{error}</p> : null}

        <button
          type="button"
          className="btn primary install-continue"
          disabled={!acknowledged || downloading || !validation.valid}
          onClick={() => void handleContinue()}
        >
          {downloading ? ui.install.saving : ui.install.continue}
        </button>
        {onBackToCatalog ? (
          <button type="button" className="btn ghost" onClick={onBackToCatalog}>
            {ui.install.allAdventures}
          </button>
        ) : null}
      </main>
    </div>
  );
}