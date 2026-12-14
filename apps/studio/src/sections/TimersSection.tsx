import { useMemo, useState } from "react";
import type { TimerDefinition } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { Field } from "../components/Field";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { collectTimerUsage } from "../timerUsage";

export function TimersSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.timers[0]?.id ?? null);
  const selected = pkg.timers.find((t) => t.id === selectedId) ?? null;

  const usage = useMemo(
    () => (selected ? collectTimerUsage(pkg, selected.id) : null),
    [pkg, selected],
  );

  const addTimer = () => {
    const id = `timer_${pkg.timers.length + 1}`;
    const timer: TimerDefinition = {
      id,
      duration_minutes: 2,
      expiration_event: pkg.events[0]?.id,
    };
    updatePackage((p) => ({ ...p, timers: [...p.timers, timer] }));
    setSelectedId(id);
  };

  const updateTimer = (patch: Partial<TimerDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      timers: p.timers.map((t) => (t.id === selectedId ? { ...t, ...patch } : t)),
    }));
  };

  const removeTimer = () => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      timers: p.timers.filter((t) => t.id !== selectedId),
    }));
    setSelectedId(pkg.timers.find((t) => t.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.timers}
        items={pkg.timers.map((t) => ({
          id: t.id,
          title: `${t.id} (${t.duration_minutes} min)`,
        }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addTimer}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit timer</h3>
            <button type="button" className="btn ghost small danger-text" onClick={removeTimer}>
              Remove
            </button>
          </div>
          <p className="studio-field-hint studio-form-section-lead">
            Timers run in real time. When one expires, the engine runs its expiration event (usually
            sets flags). Players do not see a countdown in the story yet — use location description
            variants with <code className="mono-inline">timer_active</code> conditions for
            “still waiting” text.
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
                  timers: p.timers.map((t) => (t.id === oldId ? { ...t, id: newId } : t)),
                  rooms: p.rooms.map((room) => {
                    if (room.random_encounter?.linger_timer !== oldId) {
                      return room;
                    }
                    return {
                      ...room,
                      random_encounter: {
                        ...room.random_encounter,
                        linger_timer: newId,
                      },
                    };
                  }),
                }));
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Duration (minutes)">
            <input
              className="studio-input"
              type="number"
              min={1}
              step={1}
              value={selected.duration_minutes}
              onChange={(e) =>
                updateTimer({ duration_minutes: Math.max(1, Number(e.target.value) || 1) })
              }
            />
          </Field>
          <Field
            label="Expiration event"
            hint="Runs once when the timer finishes (defined in adventure YAML events today)."
          >
            <select
              className="studio-input"
              value={selected.expiration_event ?? ""}
              onChange={(e) =>
                updateTimer({ expiration_event: e.target.value || undefined })
              }
            >
              <option value="">—</option>
              {selected.expiration_event &&
              !pkg.events.some((ev) => ev.id === selected.expiration_event) ? (
                <option value={selected.expiration_event}>
                  {selected.expiration_event} (missing — pick another or clear)
                </option>
              ) : null}
              {pkg.events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.id}
                </option>
              ))}
            </select>
          </Field>

          {usage ? (
            <div className="studio-form-section">
              <h4 className="studio-subhead">Where this timer is used</h4>
              {usage.lingerRooms.length > 0 ? (
                <UsageList title="Random encounter linger" items={usage.lingerRooms.map((r) => r.title)} />
              ) : null}
              {usage.eventActions.length > 0 ? (
                <UsageList
                  title={ui.nav.events}
                  items={usage.eventActions.map((a) => `${a.eventId} → ${a.actionType}`)}
                />
              ) : null}
              {usage.conditions.length > 0 ? (
                <UsageList
                  title={ui.nav.conditions}
                  items={usage.conditions.map((c) => `${c.conditionId} (${c.type})`)}
                />
              ) : null}
              {usage.descriptionVariants.length > 0 ? (
                <div className="timer-variant-list">
                  <p className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
                    Player-facing text (location variants)
                  </p>
                  {usage.descriptionVariants.map((v) => (
                    <div key={`${v.roomId}-${v.conditionId}`} className="timer-variant panel inset">
                      <strong>{v.roomTitle}</strong>
                      <span className="studio-field-hint"> when {v.conditionId}</span>
                      <p>{v.description}</p>
                    </div>
                  ))}
                </div>
              ) : null}
              {usage.lingerRooms.length === 0 &&
              usage.eventActions.length === 0 &&
              usage.conditions.length === 0 &&
              usage.descriptionVariants.length === 0 ? (
                <p className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
                  Not referenced yet. Link it from a location random encounter, or add
                  start_timer / expiration_event in YAML.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="studio-lead">
          Add timers here (e.g. <code className="mono-inline">shade_linger</code>), then pick them on
          a location’s random encounter.
        </p>
      )}
    </div>
  );
}

function UsageList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="timer-usage-block">
      <p className="studio-field-hint" style={{ fontStyle: "normal", margin: "0 0 0.25rem" }}>
        {title}
      </p>
      <ul className="studio-usage-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}