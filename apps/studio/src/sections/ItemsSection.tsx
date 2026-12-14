import { useState } from "react";
import type { ItemDefinition } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { ensureDesignNodePosition } from "../designPatch";
import { useMapEntityFocus } from "../hooks/useMapEntityFocus";
import { renameEntityIdInPackage } from "../entityRename";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { deleteMapEntity } from "../mapEntityMutations";
import { uniqueEntityId } from "../slugId";

export function ItemsSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage, remapMapFocusAfterEntityRename } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.items[0]?.id ?? null);
  useMapEntityFocus("item", setSelectedId);
  const selected = pkg.items.find((i) => i.id === selectedId) ?? null;

  const addItem = () => {
    const id = uniqueEntityId(pkg, `item_${pkg.items.length + 1}`);
    const item: ItemDefinition = { id, title: "New item", description: "" };
    updatePackage((p) =>
      ensureDesignNodePosition({ ...p, items: [...p.items, item] }, `item:${id}`),
    );
    setSelectedId(id);
  };

  const updateItem = (patch: Partial<ItemDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      items: p.items.map((i) => (i.id === selectedId ? { ...i, ...patch } : i)),
    }));
  };

  const setModifier = (key: "damage" | "hp", raw: string) => {
    if (!selected) {
      return;
    }
    const num = raw.trim() === "" ? undefined : Number(raw);
    const mods = { ...selected.modifiers };
    if (num === undefined || Number.isNaN(num)) {
      delete mods[key];
    } else {
      mods[key] = num;
    }
    const hasMods = mods.damage != null || mods.hp != null;
    updateItem({ modifiers: hasMods ? mods : undefined });
  };

  const removeItem = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => deleteMapEntity(p, `item:${selectedId}`) ?? p);
    setSelectedId(pkg.items.find((i) => i.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.items}
        items={pkg.items.map((i) => ({ id: i.id, title: i.title }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addItem}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit item</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeItem}>
              {ui.common.remove}
            </button>
          </div>
          <Field label="Name">
            <input
              className="studio-input"
              value={selected.title}
              onChange={(e) => updateItem({ title: e.target.value })}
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
                      items: p.items.map((i) => (i.id === oldId ? { ...i, id: newId } : i)),
                    },
                    "item",
                    oldId,
                    newId,
                  ),
                );
                remapMapFocusAfterEntityRename("item", oldId, newId);
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Description">
            <StudioTextarea
              rows={3}
              commit="optional"
              value={selected.description ?? ""}
              onValueChange={(description) => updateItem({ description })}
            />
          </Field>
          <Field label="Damage bonus" hint="Best item modifier applies in combat.">
            <input
              className="studio-input"
              type="number"
              min={0}
              value={selected.modifiers?.damage ?? ""}
              onChange={(e) => setModifier("damage", e.target.value)}
            />
          </Field>
          <Field label="HP bonus">
            <input
              className="studio-input"
              type="number"
              min={0}
              value={selected.modifiers?.hp ?? ""}
              onChange={(e) => setModifier("hp", e.target.value)}
            />
          </Field>
        </div>
      ) : (
        <p className="studio-lead">Add or select an item.</p>
      )}
    </div>
  );
}