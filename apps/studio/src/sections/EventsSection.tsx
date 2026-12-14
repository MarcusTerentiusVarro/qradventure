import { useState } from "react";
import type { EventDefinition } from "@qr-adventure/engine";
import { EventActionEditor } from "../components/EventActionEditor";
import { EntityList } from "../components/EntityList";
import { Field } from "../components/Field";
import { renameEventIdInPackage } from "../eventRename";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";

export function EventsSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.events[0]?.id ?? null);
  const selected = pkg.events.find((e) => e.id === selectedId) ?? null;

  const addEvent = () => {
    const id = `event_${pkg.events.length + 1}`;
    const event: EventDefinition = { id, actions: [] };
    updatePackage((p) => ({ ...p, events: [...p.events, event] }));
    setSelectedId(id);
  };

  const updateEvent = (patch: Partial<EventDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      events: p.events.map((e) => (e.id === selectedId ? { ...e, ...patch } : e)),
    }));
  };

  const removeEvent = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      events: p.events.filter((e) => e.id !== selectedId),
    }));
    setSelectedId(pkg.events.find((e) => e.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.events}
        items={pkg.events.map((e) => ({
          id: e.id,
          title: `${e.id} (${e.actions.length} actions)`,
        }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addEvent}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit event</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeEvent}>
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
                updatePackage((p) =>
                  renameEventIdInPackage(
                    {
                      ...p,
                      events: p.events.map((ev) =>
                        ev.id === oldId ? { ...ev, id: newId } : ev,
                      ),
                    },
                    oldId,
                    newId,
                  ),
                );
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Actions" hint="Run in order when this event fires.">
            <EventActionEditor
              pkg={pkg}
              actions={selected.actions}
              onChange={(actions) => updateEvent({ actions })}
            />
          </Field>
        </div>
      ) : (
        <p className="studio-lead">
          Events are triggered from location entry, object interaction, timers, and combat.
        </p>
      )}
    </div>
  );
}