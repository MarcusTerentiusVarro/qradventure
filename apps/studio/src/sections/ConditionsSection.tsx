import { useState } from "react";
import type { ConditionDefinition } from "@qr-adventure/engine";
import {
  ConditionParametersEditor,
  ConditionTypeSelect,
  createDefaultCondition,
} from "../components/ConditionEditor";
import { EntityList } from "../components/EntityList";
import { Field } from "../components/Field";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import type { StudioConditionType } from "../studioSchema";

export function ConditionsSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.conditions[0]?.id ?? null);
  const selected = pkg.conditions.find((c) => c.id === selectedId) ?? null;

  const addCondition = () => {
    const c = createDefaultCondition("flag_equals", pkg);
    c.id = `condition_${pkg.conditions.length + 1}`;
    updatePackage((p) => ({ ...p, conditions: [...p.conditions, c] }));
    setSelectedId(c.id);
  };

  const updateCondition = (patch: Partial<ConditionDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      conditions: p.conditions.map((c) => (c.id === selectedId ? { ...c, ...patch } : c)),
    }));
  };

  const removeCondition = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      conditions: p.conditions.filter((c) => c.id !== selectedId),
    }));
    setSelectedId(pkg.conditions.find((c) => c.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.conditions}
        items={pkg.conditions.map((c) => ({ id: c.id, title: `${c.id} (${c.type})` }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addCondition}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit condition</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeCondition}>
              Remove
            </button>
          </div>
          <Field label="Internal id">
            <input
              className="studio-input mono"
              value={selected.id}
              onChange={(e) => {
                const newId = e.target.value;
                const oldId = selected.id;
                updatePackage((p) => ({
                  ...p,
                  conditions: p.conditions.map((c) => (c.id === oldId ? { ...c, id: newId } : c)),
                }));
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Type">
            <ConditionTypeSelect
              value={selected.type}
              onChange={(type) => {
                const next = createDefaultCondition(type, pkg);
                next.id = selected.id;
                updateCondition(next);
              }}
            />
          </Field>
          <ConditionParametersEditor
            pkg={pkg}
            condition={selected}
            onChange={(c) => updateCondition(c)}
          />
        </div>
      ) : (
        <p className="studio-lead">
          Conditions gate locations, objects, monsters, and alternate descriptions.
        </p>
      )}
    </div>
  );
}