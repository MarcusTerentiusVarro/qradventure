import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, hint, children }: FieldProps) {
  return (
    <label className="studio-field">
      <span className="studio-field-label">{label}</span>
      {hint ? <span className="studio-field-hint">{hint}</span> : null}
      {children}
    </label>
  );
}