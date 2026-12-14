import type { DescriptionVariant } from "@qr-adventure/engine";
import type { AdventurePackage } from "@qr-adventure/engine";
import { Field } from "./Field";
import { PLACEHOLDER_HINT_DESCRIPTION_VARIANT_TIMER } from "../placeholderHints";
import { StudioTextarea } from "./StudioTextarea";

export function DescriptionVariantsEditor({
  pkg,
  variants,
  onChange,
}: {
  pkg: AdventurePackage;
  variants: DescriptionVariant[] | undefined;
  onChange: (next: DescriptionVariant[] | undefined) => void;
}) {
  const list = variants ?? [];

  const updateAt = (index: number, patch: Partial<DescriptionVariant>) => {
    const next = list.map((v, i) => (i === index ? { ...v, ...patch } : v));
    onChange(next.length > 0 ? next : undefined);
  };

  const add = () => {
    const firstCond = pkg.conditions[0]?.id ?? "some_condition";
    onChange([
      ...list,
      { required_condition: firstCond, description: "Alternate description when condition is true." },
    ]);
  };

  const remove = (index: number) => {
    const next = list.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : undefined);
  };

  return (
    <div className="studio-form-section">
      <h4 className="studio-subhead">Description variants</h4>
      <p className="studio-field-hint studio-form-section-lead">
        Shown instead of the default description when the condition is true (first match wins).{" "}
        {PLACEHOLDER_HINT_DESCRIPTION_VARIANT_TIMER}
      </p>
      {list.map((v, index) => (
        <div key={index} className="panel inset variant-block">
          <div className="editor-head">
            <span className="studio-field-hint" style={{ fontStyle: "normal" }}>
              Variant {index + 1}
            </span>
            <button type="button" className="btn ghost small danger-text" onClick={() => remove(index)}>
              Remove
            </button>
          </div>
          <Field label="When condition">
            <select
              className="studio-input"
              value={v.required_condition}
              onChange={(e) => updateAt(index, { required_condition: e.target.value })}
            >
              {pkg.conditions.length === 0 ? (
                <option value={v.required_condition}>Add conditions first</option>
              ) : null}
              {pkg.conditions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Description">
            <StudioTextarea
              rows={3}
              value={v.description}
              onValueChange={(description) =>
                updateAt(index, { description: description ?? "" })
              }
            />
          </Field>
        </div>
      ))}
      <button type="button" className="btn small" onClick={add}>
        Add variant
      </button>
    </div>
  );
}