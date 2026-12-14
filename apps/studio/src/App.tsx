import { useRef, type ChangeEvent } from "react";
import type { StudioSection } from "./projectContext";
import { ProjectProvider, useProject } from "./projectContext";
import { StudioLocaleProvider, useStudioUi } from "./studioLocale";
import { StudioLanguageSelector } from "./components/StudioLanguageSelector";
import { AdventureSection } from "./sections/AdventureSection";
import { ItemsSection } from "./sections/ItemsSection";
import { LocationsSection } from "./sections/LocationsSection";
import { MonstersSection } from "./sections/MonstersSection";
import { TimersSection } from "./sections/TimersSection";
import { EventsSection } from "./sections/EventsSection";
import { ConditionsSection } from "./sections/ConditionsSection";
import { ObjectsSection } from "./sections/ObjectsSection";
import { PuzzlesSection } from "./sections/PuzzlesSection";
import { QrSection } from "./sections/QrSection";
import { GraphSection } from "./sections/GraphSection";
import { FloorsSection } from "./sections/FloorsSection";
import { PlayerCopySection } from "./sections/PlayerCopySection";
import { ValidationSection } from "./sections/ValidationSection";
import { savePackageYaml } from "./yaml-io";
import "./studio.css";

const STUDIO_SECTIONS: StudioSection[] = [
  "adventure",
  "locations",
  "objects",
  "items",
  "monsters",
  "timers",
  "events",
  "conditions",
  "puzzles",
  "qr",
  "graph",
  "floors",
  "copy",
  "validation",
];

function StudioApp() {
  const ui = useStudioUi();
  const {
    pkg,
    fileName,
    dirty,
    validation,
    section,
    setSection,
    newProject,
    loadYaml,
    markSaved,
  } = useProject();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFile = () => fileInputRef.current?.click();

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) {
      return;
    }
    const text = await file.text();
    loadYaml(text, file.name);
  };

  const exportPackage = () => {
    const name = fileName ?? `${pkg.adventure.id || "adventure"}.yaml`;
    void savePackageYaml(pkg, name).then((result) => {
      if (result !== "cancelled") {
        markSaved(name);
      }
    });
  };

  return (
    <div className="studio-app">
      <header className="studio-toolbar">
        <span className="studio-brand">{ui.shell.brand}</span>
        <StudioLanguageSelector />
        <div className="toolbar-actions">
          <button type="button" className="btn ghost" onClick={newProject}>
            {ui.shell.newProject}
          </button>
          <button type="button" className="btn" onClick={openFile}>
            {ui.shell.openFile}
          </button>
          <button
            type="button"
            className={`btn primary${!validation.valid ? " export-wip" : ""}`}
            onClick={exportPackage}
            title={validation.valid ? ui.shell.exportTitleValid : ui.shell.exportTitleWip}
          >
            {ui.shell.exportYaml}
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".yaml,.yml,text/yaml"
          className="sr-only"
          onChange={onFileChange}
        />
        <span className="studio-doc-title">
          {fileName ?? ui.shell.untitled}
          {dirty ? " *" : ""}
        </span>
      </header>

      <div className="studio-body">
        <nav className="studio-nav panel">
          <ul>
            {STUDIO_SECTIONS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className={`nav-btn${section === id ? " active" : ""}`}
                  onClick={() => setSection(id)}
                >
                  {ui.nav[id]}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="studio-workspace">
          {section === "adventure" ? <AdventureSection /> : null}
          {section === "locations" ? <LocationsSection /> : null}
          {section === "objects" ? <ObjectsSection /> : null}
          {section === "items" ? <ItemsSection /> : null}
          {section === "monsters" ? <MonstersSection /> : null}
          {section === "timers" ? <TimersSection /> : null}
          {section === "events" ? <EventsSection /> : null}
          {section === "conditions" ? <ConditionsSection /> : null}
          {section === "puzzles" ? <PuzzlesSection /> : null}
          {section === "qr" ? <QrSection /> : null}
          {section === "graph" ? <GraphSection /> : null}
          {section === "floors" ? <FloorsSection /> : null}
          {section === "copy" ? <PlayerCopySection /> : null}
          {section === "validation" ? <ValidationSection /> : null}
        </main>
      </div>

      <footer className="studio-status">
        <span className={validation.valid ? "status-ok" : "status-bad"}>
          {validation.valid
            ? (() => {
                const notes = validation.issues.filter((i) => i.severity === "warning").length;
                return notes > 0 ? ui.shell.validNotes(notes) : ui.shell.valid;
              })()
            : ui.shell.errors(
                validation.issues.filter((i) => (i.severity ?? "error") === "error").length,
              )}
        </span>
        <span className="status-muted">
          {pkg.adventure.title} · v{pkg.adventure.version}
        </span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StudioLocaleProvider>
      <ProjectProvider>
        <StudioApp />
      </ProjectProvider>
    </StudioLocaleProvider>
  );
}