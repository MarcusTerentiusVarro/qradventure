import {
  catalogDisplayTitle,
  listCatalogEntries,
} from "./adventureCatalog";
import { adventureCountsFromCatalog } from "./adventurePackageSummary";
import { useUi } from "./clientUiSettings";
import { AdventureSummaryFacts } from "./components/AdventureSummaryFacts";
import { LanguageSelector } from "./components/LanguageSelector";

interface CatalogPickerProps {
  onSelect: (adventureId: string) => void;
  onBack?: () => void;
}

export function CatalogPicker({ onSelect, onBack }: CatalogPickerProps) {
  const ui = useUi();

  return (
    <div className="app install-app">
      <main className="main install-main">
        <section className="panel client-settings-panel">
          <LanguageSelector />
        </section>
        <section className="panel room-panel muted">
          <h1>{ui.catalog.title}</h1>
          <p className="room-text">
            {ui.catalog.hintLead} <code>POC-INSTALL</code>, <code>BT-INSTALL</code>.
          </p>
        </section>
        <ul className="sim-list install-picker">
          {listCatalogEntries().map((entry) => (
            <li key={entry.id}>
              <button type="button" className="sim-item install-catalog-item" onClick={() => onSelect(entry.id)}>
                <AdventureSummaryFacts
                  title={catalogDisplayTitle(entry.meta)}
                  language={entry.meta.language}
                  counts={adventureCountsFromCatalog(entry.meta)}
                  titleAs="p"
                />
              </button>
            </li>
          ))}
        </ul>
        {onBack ? (
          <button type="button" className="btn ghost install-continue" onClick={onBack}>
            {ui.catalog.back}
          </button>
        ) : null}
      </main>
    </div>
  );
}