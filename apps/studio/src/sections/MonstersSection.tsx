import { useState } from "react";
import type { MonsterDefinition } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { EventIdListEditor } from "../components/EventIdPicker";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { ensureDesignNodePosition } from "../designPatch";
import { useMapEntityFocus } from "../hooks/useMapEntityFocus";
import { renameEntityIdInPackage } from "../entityRename";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { deleteMapEntity } from "../mapEntityMutations";
import { uniqueEntityId } from "../slugId";

export function MonstersSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage, remapMapFocusAfterEntityRename } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.monsters[0]?.id ?? null);
  useMapEntityFocus("monster", setSelectedId);
  const selected = pkg.monsters.find((m) => m.id === selectedId) ?? null;

  const addMonster = () => {
    const id = uniqueEntityId(pkg, `monster_${pkg.monsters.length + 1}`);
    const monster: MonsterDefinition = {
      id,
      title: "New monster",
      hp: 5,
      damage: 2,
      presence_description: "A foe blocks the way.",
    };
    updatePackage((p) =>
      ensureDesignNodePosition({ ...p, monsters: [...p.monsters, monster] }, `monster:${id}`),
    );
    setSelectedId(id);
  };

  const updateMonster = (patch: Partial<MonsterDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      monsters: p.monsters.map((m) => (m.id === selectedId ? { ...m, ...patch } : m)),
    }));
  };

  const removeMonster = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => deleteMapEntity(p, `monster:${selectedId}`) ?? p);
    setSelectedId(pkg.monsters.find((m) => m.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.monsters}
        items={pkg.monsters.map((m) => ({ id: m.id, title: m.title }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addMonster}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit monster</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeMonster}>
              {ui.common.remove}
            </button>
          </div>
          <Field label="Name">
            <input
              className="studio-input"
              value={selected.title}
              onChange={(e) => updateMonster({ title: e.target.value })}
            />
          </Field>
          <Field label="Internal id">
            <input
              className="studio-input mono"
              value={selected.id}
              onChange={(e) => {
                const newId = e.target.value;
                const oldId = selected.id;
                updatePackage((p) =>
                  renameEntityIdInPackage(
                    {
                      ...p,
                      monsters: p.monsters.map((m) => (m.id === oldId ? { ...m, id: newId } : m)),
                    },
                    "monster",
                    oldId,
                    newId,
                  ),
                );
                remapMapFocusAfterEntityRename("monster", oldId, newId);
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="HP">
            <input
              className="studio-input"
              type="number"
              min={1}
              value={selected.hp}
              onChange={(e) => updateMonster({ hp: Number(e.target.value) || 1 })}
            />
          </Field>
          <Field label="Damage">
            <input
              className="studio-input"
              type="number"
              min={0}
              value={selected.damage}
              onChange={(e) => updateMonster({ damage: Number(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Requires condition" hint="Foe only appears when this condition is true.">
            <select
              className="studio-input"
              value={selected.required_condition ?? ""}
              onChange={(e) =>
                updateMonster({ required_condition: e.target.value || undefined })
              }
            >
              <option value="">Always</option>
              {pkg.conditions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Presence text">
            <StudioTextarea
              rows={3}
              commit="optional"
              value={selected.presence_description ?? ""}
              onValueChange={(presence_description) =>
                updateMonster({ presence_description })
              }
            />
          </Field>
          <Field label="Defeated text" hint="Appended to room description after victory.">
            <StudioTextarea
              rows={2}
              commit="optional"
              value={selected.defeated_description ?? ""}
              onValueChange={(defeated_description) =>
                updateMonster({ defeated_description })
              }
            />
          </Field>
          <Field label="Retreat message" hint="Shown when the player retreats from this foe.">
            <StudioTextarea
              rows={2}
              commit="optional"
              value={selected.retreat_message ?? ""}
              onValueChange={(retreat_message) => updateMonster({ retreat_message })}
            />
          </Field>
          <Field label="Score reward">
            <input
              className="studio-input"
              type="number"
              value={selected.rewards?.score ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw.trim() === "") {
                  updateMonster({ rewards: undefined });
                  return;
                }
                const score = Number(raw.trim());
                updateMonster({
                  rewards: Number.isFinite(score) ? { score } : undefined,
                });
              }}
            />
          </Field>
          <EventIdListEditor
            pkg={pkg}
            label="Victory events"
            hint="Run after this monster is defeated."
            ids={selected.victory_events}
            onChange={(victory_events) => updateMonster({ victory_events })}
          />
        </div>
      ) : (
        <p className="studio-lead">Add or select a monster.</p>
      )}
    </div>
  );
}