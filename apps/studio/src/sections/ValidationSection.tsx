import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";

export function ValidationSection() {
  const ui = useStudioUi();
  const { validation } = useProject();
  const errors = validation.issues.filter((i) => (i.severity ?? "error") === "error");
  const warnings = validation.issues.filter((i) => i.severity === "warning");

  return (
    <div className="studio-workspace-inner">
      <h2>{ui.validation.title}</h2>
      <p className={`validation-pill ${validation.valid ? "ok" : "bad"}`}>
        {validation.valid
          ? warnings.length > 0
            ? ui.validation.validWithNotes(warnings.length)
            : ui.validation.packageValid
          : ui.validation.errorsBlockExport}
      </p>
      <ul className="validation-list">
        {validation.issues.map((issue, index) => (
          <li
            key={`${issue.code}-${index}`}
            className={`panel validation-row${issue.severity === "warning" ? " validation-warning" : ""}`}
          >
            <code>{issue.code}</code>
            <div className="validation-row-body">
              <span className="validation-message">{issue.message}</span>
              {issue.hint ? <p className="validation-hint">{issue.hint}</p> : null}
            </div>
          </li>
        ))}
      </ul>
      {errors.length === 0 && warnings.length === 0 ? (
        <p className="studio-lead">{ui.validation.noIssues}</p>
      ) : null}
    </div>
  );
}