import type { AdventurePackage, ConditionDefinition } from "@qr-adventure/engine";
import { CONDITION_TYPES, type StudioConditionType } from "../studioSchema";
import { Field } from "./Field";
import { PLACEHOLDER_HINT_TIMER_CONDITION } from "../placeholderHints";
import { StudioTextarea } from "./StudioTextarea";

function defaultCondition(type: StudioConditionType, pkg: AdventurePackage): ConditionDefinition {
  const id = `cond_${pkg.conditions.length + 1}`;
  switch (type) {
    case "inventory_contains":
      return { id, type, parameters: { item: pkg.items[0]?.id ?? "" } };
    case "flag_equals":
      return { id, type, parameters: { flag: "some_flag", value: true } };
    case "timer_active":
    case "timer_expired":
      return { id, type, parameters: { timer: pkg.timers[0]?.id ?? "" } };
    case "current_room":
      return { id, type, parameters: { room: pkg.rooms[0]?.id ?? "" } };
    case "hp_at_most":
    case "hp_at_least":
    case "hp_equals":
      return { id, type, parameters: { value: 1 } };
    case "score_at_most":
    case "score_at_least":
    case "score_equals":
      return { id, type, parameters: { value: 0 } };
    case "and":
    case "or":
      return { id, type, parameters: { operands: [] } };
    case "not":
      return { id, type, parameters: { operands: [""] } };
  }
}

export function ConditionParametersEditor({
  pkg,
  condition,
  onChange,
}: {
  pkg: AdventurePackage;
  condition: ConditionDefinition;
  onChange: (c: ConditionDefinition) => void;
}) {
  const p = condition.parameters ?? {};
  const setParams = (parameters: Record<string, unknown>) => {
    onChange({ ...condition, parameters });
  };

  switch (condition.type) {
    case "inventory_contains":
      return (
        <Field label="Item">
          <select
            className="studio-input"
            value={(p.item as string) ?? ""}
            onChange={(e) => setParams({ item: e.target.value })}
          >
            {pkg.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.id}
              </option>
            ))}
          </select>
        </Field>
      );
    case "flag_equals":
      return (
        <>
          <Field label="Flag">
            <input
              className="studio-input mono"
              value={(p.flag as string) ?? ""}
              onChange={(e) => setParams({ ...p, flag: e.target.value })}
            />
          </Field>
          <Field label="Equals">
            <select
              className="studio-input"
              value={p.value === true ? "true" : "false"}
              onChange={(e) => setParams({ ...p, flag: p.flag, value: e.target.value === "true" })}
            >
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </Field>
        </>
      );
    case "timer_active":
    case "timer_expired":
      return (
        <>
          <Field label="Timer">
            <select
              className="studio-input"
              value={(p.timer as string) ?? ""}
              onChange={(e) => setParams({ ...p, timer: e.target.value })}
            >
              {pkg.timers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </Field>
          {condition.type === "timer_active" ? (
            <Field
              label="Blocked entry message (optional)"
              hint={PLACEHOLDER_HINT_TIMER_CONDITION}
            >
              <StudioTextarea
                rows={2}
                commit="optional"
                value={(p.blocked_message as string) ?? ""}
                onValueChange={(blocked_message) =>
                  setParams({ ...p, blocked_message })
                }
                placeholder="Wait until {time} to enter."
              />
            </Field>
          ) : null}
        </>
      );
    case "current_room":
      return (
        <Field label="Room">
          <select
            className="studio-input"
            value={(p.room as string) ?? ""}
            onChange={(e) => setParams({ room: e.target.value })}
          >
            {pkg.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id}
              </option>
            ))}
          </select>
        </Field>
      );
    case "hp_at_most":
    case "hp_at_least":
    case "hp_equals":
    case "score_at_most":
    case "score_at_least":
    case "score_equals":
      return (
        <Field label="Value">
          <input
            className="studio-input"
            type="number"
            value={typeof p.value === "number" ? p.value : 0}
            onChange={(e) => setParams({ value: Number(e.target.value) })}
          />
        </Field>
      );
    case "and":
    case "or":
    case "not":
      return (
        <OperandListEditor
          pkg={pkg}
          operands={(p.operands as string[]) ?? []}
          max={condition.type === "not" ? 1 : undefined}
          onChange={(operands) => setParams({ operands })}
        />
      );
    default:
      return null;
  }
}

function OperandListEditor({
  pkg,
  operands,
  max,
  onChange,
}: {
  pkg: AdventurePackage;
  operands: string[];
  max?: number;
  onChange: (operands: string[]) => void;
}) {
  const list = max === 1 ? operands.slice(0, 1) : operands;

  const setAt = (index: number, id: string) => {
    const next = [...list];
    next[index] = id;
    onChange(next.filter(Boolean));
  };

  const add = () => {
    if (max === 1) {
      onChange([pkg.conditions[0]?.id ?? ""]);
      return;
    }
    onChange([...list, pkg.conditions[0]?.id ?? ""]);
  };

  const remove = (index: number) => {
    onChange(list.filter((_, i) => i !== index));
  };

  return (
    <Field label={max === 1 ? "Operand condition" : "Operand conditions"}>
      {list.map((op, index) => (
        <div key={index} className="operand-row">
          <select
            className="studio-input"
            value={op}
            onChange={(e) => setAt(index, e.target.value)}
          >
            {pkg.conditions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
          {max !== 1 ? (
            <button type="button" className="btn ghost small" onClick={() => remove(index)}>
              ×
            </button>
          ) : null}
        </div>
      ))}
      {max !== 1 ? (
        <button type="button" className="btn small" onClick={add}>
          Add operand
        </button>
      ) : null}
    </Field>
  );
}

export function createDefaultCondition(
  type: StudioConditionType,
  pkg: AdventurePackage,
): ConditionDefinition {
  return defaultCondition(type, pkg);
}

export function ConditionTypeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (type: StudioConditionType) => void;
}) {
  return (
    <select
      className="studio-input"
      value={value}
      onChange={(e) => onChange(e.target.value as StudioConditionType)}
    >
      {CONDITION_TYPES.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
}