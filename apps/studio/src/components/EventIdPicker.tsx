import type { AdventurePackage } from "@qr-adventure/engine";
import { Field } from "./Field";

export function EventIdListEditor({
  pkg,
  label,
  hint,
  ids,
  onChange,
}: {
  pkg: AdventurePackage;
  label: string;
  hint?: string;
  ids: string[] | undefined;
  onChange: (next: string[] | undefined) => void;
}) {
  const list = ids ?? [];

  const toggle = (eventId: string) => {
    const set = new Set(list);
    if (set.has(eventId)) {
      set.delete(eventId);
    } else {
      set.add(eventId);
    }
    const next = [...set];
    onChange(next.length > 0 ? next : undefined);
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...list];
    const j = index + dir;
    if (j < 0 || j >= next.length) {
      return;
    }
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  };

  const knownEventIds = new Set(pkg.events.map((e) => e.id));
  const missingIds = list.filter((id) => !knownEventIds.has(id));

  const removeMissing = (eventId: string) => {
    const next = list.filter((id) => id !== eventId);
    onChange(next.length > 0 ? next : undefined);
  };

  if (pkg.events.length === 0 && missingIds.length === 0) {
    return (
      <Field label={label} hint={hint}>
        <p className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
          No events yet — add them under Events.
        </p>
      </Field>
    );
  }

  return (
    <Field label={label} hint={hint}>
      {missingIds.length > 0 ? (
        <ul className="studio-check-list" style={{ marginBottom: "0.75rem" }}>
          {missingIds.map((id) => {
            const order = list.indexOf(id);
            return (
              <li key={id} className="studio-check-row">
                <span className="mono-inline" title="Event not found — rename may have left a stale link">
                  {id}
                </span>
                <span className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
                  (missing event)
                </span>
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => removeMissing(id)}
                >
                  Remove
                </button>
                {list.length > 1 ? (
                  <span className="studio-check-order">
                    <button
                      type="button"
                      className="btn ghost small"
                      disabled={order === 0}
                      onClick={() => move(order, -1)}
                      aria-label="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn ghost small"
                      disabled={order === list.length - 1}
                      onClick={() => move(order, 1)}
                      aria-label="Move down"
                    >
                      ↓
                    </button>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      <ul className="studio-check-list">
        {pkg.events.map((ev) => {
          const checked = list.includes(ev.id);
          const order = list.indexOf(ev.id);
          return (
            <li key={ev.id} className="studio-check-row">
              <label className="studio-checkbox">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(ev.id)}
                />
                <span className="mono-inline">{ev.id}</span>
              </label>
              {checked && list.length > 1 ? (
                <span className="studio-check-order">
                  <button
                    type="button"
                    className="btn ghost small"
                    disabled={order === 0}
                    onClick={() => move(order, -1)}
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn ghost small"
                    disabled={order === list.length - 1}
                    onClick={() => move(order, 1)}
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Field>
  );
}