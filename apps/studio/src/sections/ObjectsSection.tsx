import { useState } from "react";
import type { ObjectDefinition } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { DescriptionVariantsEditor } from "../components/DescriptionVariantsEditor";
import { EventIdListEditor } from "../components/EventIdPicker";
import { ObjectRoomPlacement } from "../components/ObjectRoomPlacement";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { ensureDesignNodePosition } from "../designPatch";
import { useMapEntityFocus } from "../hooks/useMapEntityFocus";
import { renameEntityIdInPackage } from "../entityRename";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { createQrMappingForTarget } from "../qrAutoMapping";
import { entityHasQrMapping } from "../qrCoverage";
import { deleteMapEntity } from "../mapEntityMutations";
import { uniqueEntityId } from "../slugId";

export function ObjectsSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage, remapMapFocusAfterEntityRename } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.objects[0]?.id ?? null);
  useMapEntityFocus("object", setSelectedId);

  const selected = pkg.objects.find((o) => o.id === selectedId) ?? null;
  const selectedHasQr = selected ? entityHasQrMapping(pkg, "object", selected.id) : true;

  const addObject = () => {
    const id = uniqueEntityId(pkg, `object_${pkg.objects.length + 1}`);
    const obj: ObjectDefinition = { id, title: "New object", description: "" };
    updatePackage((p) =>
      ensureDesignNodePosition({ ...p, objects: [...p.objects, obj] }, `object:${id}`),
    );
    setSelectedId(id);
  };

  const updateObject = (patch: Partial<ObjectDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      objects: p.objects.map((o) => (o.id === selectedId ? { ...o, ...patch } : o)),
    }));
  };

  const removeObject = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => deleteMapEntity(p, `object:${selectedId}`) ?? p);
    setSelectedId(pkg.objects.find((o) => o.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.objects}
        items={pkg.objects.map((o) => ({ id: o.id, title: o.title }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addObject}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit object</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeObject}>
              {ui.common.remove}
            </button>
          </div>
          {!selectedHasQr ? (
            <div className="studio-inline-notice panel">
              <p className="muted-inline">No QR mapping for this object yet.</p>
              <button
                type="button"
                className="btn small primary"
                onClick={() => {
                  updatePackage((p) =>
                    createQrMappingForTarget(p, "object", selected.id)?.pkg ?? p,
                  );
                }}
              >
                Generate QR mapping
              </button>
            </div>
          ) : null}
          <Field label="Name">
            <input
              className="studio-input"
              value={selected.title}
              onChange={(e) => updateObject({ title: e.target.value })}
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
                      objects: p.objects.map((o) => (o.id === oldId ? { ...o, id: newId } : o)),
                    },
                    "object",
                    oldId,
                    newId,
                  ),
                );
                remapMapFocusAfterEntityRename("object", oldId, newId);
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Player description">
            <StudioTextarea
              rows={5}
              value={selected.description}
              onValueChange={(description) =>
                updateObject({ description: description ?? "" })
              }
            />
          </Field>
          <Field label="Image file">
            <input
              className="studio-input"
              value={selected.image ?? ""}
              onChange={(e) => updateObject({ image: e.target.value || undefined })}
            />
          </Field>
          <Field
            label="Interaction gate (hard)"
            hint="When false: shows base/variant text (or blocked description below) — interaction events do not run. When true: events run on scan."
          >
            <select
              className="studio-input"
              value={selected.required_condition ?? ""}
              onChange={(e) =>
                updateObject({
                  required_condition: e.target.value || undefined,
                  required_condition_blocked_description: e.target.value
                    ? selected.required_condition_blocked_description
                    : undefined,
                })
              }
            >
              <option value="">No gate (legacy first-look events)</option>
              {pkg.conditions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </Field>
          {selected.required_condition ? (
            <Field
              label="When gate is closed"
              hint="Optional. If empty, the player sees the default description and matching description variants (e.g. already have the reward)."
            >
              <StudioTextarea
                rows={3}
                commit="optional"
                value={selected.required_condition_blocked_description ?? ""}
                onValueChange={(required_condition_blocked_description) =>
                  updateObject({ required_condition_blocked_description })
                }
              />
            </Field>
          ) : null}
          <Field label="Text puzzle">
            <select
              className="studio-input"
              value={selected.puzzle ?? ""}
              onChange={(e) => updateObject({ puzzle: e.target.value || undefined })}
            >
              <option value="">None</option>
              {pkg.puzzles.map((pu) => (
                <option key={pu.id} value={pu.id}>
                  {pu.id}
                </option>
              ))}
            </select>
          </Field>
          <EventIdListEditor
            pkg={pkg}
            label="Interaction events"
            hint="Run when the player interacts with this object (in order)."
            ids={selected.interaction_events}
            onChange={(interaction_events) => updateObject({ interaction_events })}
          />
          <DescriptionVariantsEditor
            pkg={pkg}
            variants={selected.description_variants}
            onChange={(description_variants) => updateObject({ description_variants })}
          />
          <ObjectRoomPlacement
            pkg={pkg}
            objectId={selected.id}
            onChangeRooms={(fn) => updatePackage((p) => ({ ...p, rooms: fn(p.rooms) }))}
          />
        </div>
      ) : (
        <p className="studio-lead">Add or select an object.</p>
      )}
    </div>
  );
}