import type { ClientLocale } from "../locales/index.js";
import {
  adventureLanguageLabel,
  type AdventureSummaryCounts,
} from "../adventurePackageSummary";
import { useClientUiSettings } from "../clientUiSettings";

type Props = {
  title: string;
  language?: string;
  counts: AdventureSummaryCounts;
  /** Heading level for title (catalog list uses h2 inside buttons). */
  titleAs?: "h1" | "h2" | "p";
};

export function AdventureSummaryFacts({
  title,
  language,
  counts,
  titleAs = "h1",
}: Props) {
  const { locale, ui } = useClientUiSettings();
  const TitleTag = titleAs;
  const lang = adventureLanguageLabel(language, locale as ClientLocale);

  return (
    <div className="adventure-summary-facts">
      <TitleTag className="adventure-summary-title">{title}</TitleTag>
      <p className="adventure-summary-row">
        <span className="adventure-summary-key">{ui.install.languageLabel}</span>
        <span className="adventure-summary-value">{lang}</span>
      </p>
      <ul className="adventure-summary-stats">
        <li>{ui.install.statRooms(counts.roomCount)}</li>
        <li>{ui.install.statObjects(counts.objectCount)}</li>
        <li>{ui.install.statMonsters(counts.monsterCount)}</li>
      </ul>
    </div>
  );
}