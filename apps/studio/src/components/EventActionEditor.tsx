import type { AdventurePackage, EventAction } from "@qr-adventure/engine";
import { ACTION_TYPES, type StudioActionType } from "../studioSchema";
import { Field } from "./Field";

function defaultAction(type: StudioActionType): EventAction {
  switch (type) {
    case "add_item":
    case "remove_item":
      return { type, parameters: { item: "" } };
    case "set_flag":
    case "clear_flag":
      return { type, parameters: { flag: "" } };
    case "modify_hp":
    case "modify_damage":
    case "modify_score":
      return { type, parameters: { amount: 1 } };
    case "restore_hp":
      return { type };
    case "start_timer":
    case "stop_timer":
    case "expire_timer":
      return { type, parameters: { timer: "" } };
    case "move_to_room":
      return { type, parameters: { room: "" } };
    case "start_combat":
      return { type, parameters: { monster: "" } };
  }
}

export function EventActionEditor({
  pkg,
  actions,
  onChange,
}: {
  pkg: AdventurePackage;
  actions: EventAction[];
  onChange: (actions: EventAction[]) => void;
}) {
  const updateAt = (index: number, action: EventAction) => {
    onChange(actions.map((a, i) => (i === index ? action : a)));
  };

  const removeAt = (index: number) => {
    onChange(actions.filter((_, i) => i !== index));
  };

  const add = (type: StudioActionType) => {
    onChange([...actions, defaultAction(type)]);
  };

  return (
    <div className="action-list">
      {actions.map((action, index) => (
        <div key={index} className="panel inset action-row">
          <div className="editor-head">
            <select
              className="studio-input"
              value={action.type}
              onChange={(e) => updateAt(index, defaultAction(e.target.value as StudioActionType))}
            >
              {ACTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn ghost small danger-text"
              onClick={() => removeAt(index)}
            >
              Remove
            </button>
          </div>
          <ActionParameters pkg={pkg} action={action} onChange={(a) => updateAt(index, a)} />
        </div>
      ))}
      <div className="action-add">
        <select
          className="studio-input"
          defaultValue=""
          onChange={(e) => {
            const v = e.target.value as StudioActionType;
            if (v) {
              add(v);
            }
            e.target.value = "";
          }}
        >
          <option value="">Add action…</option>
          {ACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ActionParameters({
  pkg,
  action,
  onChange,
}: {
  pkg: AdventurePackage;
  action: EventAction;
  onChange: (action: EventAction) => void;
}) {
  const p = action.parameters ?? {};

  const setParam = (key: string, value: unknown) => {
    onChange({ ...action, parameters: { ...p, [key]: value } });
  };

  switch (action.type) {
    case "add_item":
    case "remove_item":
      return (
        <Field label="Item">
          <select
            className="studio-input"
            value={(p.item as string) ?? ""}
            onChange={(e) => setParam("item", e.target.value)}
          >
            <option value="">—</option>
            {pkg.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.id}
              </option>
            ))}
          </select>
        </Field>
      );
    case "set_flag":
    case "clear_flag":
      return (
        <Field label="Flag id">
          <input
            className="studio-input mono"
            value={(p.flag as string) ?? ""}
            onChange={(e) => setParam("flag", e.target.value)}
          />
        </Field>
      );
    case "modify_hp":
    case "modify_damage":
    case "modify_score":
      return (
        <Field label="Amount">
          <input
            className="studio-input"
            type="number"
            value={typeof p.amount === "number" ? p.amount : 0}
            onChange={(e) => setParam("amount", Number(e.target.value))}
          />
        </Field>
      );
    case "restore_hp":
      return <p className="studio-field-hint">Restores player to max HP.</p>;
    case "start_timer":
    case "stop_timer":
    case "expire_timer":
      return (
        <Field label="Timer">
          <select
            className="studio-input"
            value={(p.timer as string) ?? ""}
            onChange={(e) => setParam("timer", e.target.value)}
          >
            <option value="">—</option>
            {pkg.timers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}
              </option>
            ))}
          </select>
        </Field>
      );
    case "move_to_room":
      return (
        <Field label="Room">
          <select
            className="studio-input"
            value={(p.room as string) ?? ""}
            onChange={(e) => setParam("room", e.target.value)}
          >
            <option value="">—</option>
            {pkg.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}
              </option>
            ))}
          </select>
        </Field>
      );
    case "start_combat":
      return (
        <Field label="Monster">
          <select
            className="studio-input"
            value={(p.monster as string) ?? ""}
            onChange={(e) => setParam("monster", e.target.value)}
          >
            <option value="">—</option>
            {pkg.monsters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id}
              </option>
            ))}
          </select>
        </Field>
      );
    default:
      return null;
  }
}