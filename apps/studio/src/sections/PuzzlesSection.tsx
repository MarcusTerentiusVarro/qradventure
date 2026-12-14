import { useState } from "react";
import type { PuzzleDefinition } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { EventIdListEditor } from "../components/EventIdPicker";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { puzzleSolutionsOnBlur } from "../textFieldCommit";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";

export function PuzzlesSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.puzzles[0]?.id ?? null);
  const selected = pkg.puzzles.find((p) => p.id === selectedId) ?? null;

  const addPuzzle = () => {
    const id = `puzzle_${pkg.puzzles.length + 1}`;
    const puzzle: PuzzleDefinition = {
      id,
      completion_flag: `${id}_solved`,
      solutions: ["answer"],
      success_message: "Well done!",
    };
    updatePackage((p) => ({ ...p, puzzles: [...p.puzzles, puzzle] }));
    setSelectedId(id);
  };

  const updatePuzzle = (patch: Partial<PuzzleDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      puzzles: p.puzzles.map((pu) => (pu.id === selectedId ? { ...pu, ...patch } : pu)),
    }));
  };

  const removePuzzle = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      puzzles: p.puzzles.filter((pu) => pu.id !== selectedId),
      rooms: p.rooms.map((r) =>
        r.puzzle === selectedId ? { ...r, puzzle: undefined } : r,
      ),
      objects: p.objects.map((o) =>
        o.puzzle === selectedId ? { ...o, puzzle: undefined } : o,
      ),
    }));
    setSelectedId(pkg.puzzles.find((pu) => pu.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.puzzles}
        items={pkg.puzzles.map((p) => ({ id: p.id, title: p.id }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addPuzzle}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit puzzle</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removePuzzle}>
              {ui.common.remove}
            </button>
          </div>
          <p className="studio-readonly-hint">
            The question is written in the object or location description linked to this puzzle.
          </p>
          <Field label="Internal id">
            <input
              className="studio-input mono"
              value={selected.id}
              onChange={(e) => {
                const newId = e.target.value;
                const oldId = selected.id;
                updatePackage((p) => ({
                  ...p,
                  puzzles: p.puzzles.map((pu) => (pu.id === oldId ? { ...pu, id: newId } : pu)),
                  rooms: p.rooms.map((r) =>
                    r.puzzle === oldId ? { ...r, puzzle: newId } : r,
                  ),
                  objects: p.objects.map((o) =>
                    o.puzzle === oldId ? { ...o, puzzle: newId } : o,
                  ),
                }));
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Completion flag">
            <input
              className="studio-input mono"
              value={selected.completion_flag}
              onChange={(e) => updatePuzzle({ completion_flag: e.target.value })}
            />
          </Field>
          <Field label="Accepted answers" hint="One per line; not case-sensitive.">
            <StudioTextarea
              className="studio-textarea mono"
              rows={4}
              commit="none"
              value={selected.solutions.join("\n")}
              onValueChange={(raw) =>
                updatePuzzle({ solutions: (raw ?? "").split("\n") })
              }
              onBlur={(e) =>
                updatePuzzle({ solutions: puzzleSolutionsOnBlur(e.target.value) })
              }
            />
          </Field>
          <Field label="Success message">
            <StudioTextarea
              rows={2}
              value={selected.success_message}
              onValueChange={(success_message) =>
                updatePuzzle({ success_message: success_message ?? "" })
              }
            />
          </Field>
          <EventIdListEditor
            pkg={pkg}
            label="Success events"
            hint="Optional — run after a correct answer."
            ids={selected.success_events}
            onChange={(success_events) => updatePuzzle({ success_events })}
          />
        </div>
      ) : (
        <p className="studio-lead">Add a puzzle or pick one to edit.</p>
      )}
    </div>
  );
}