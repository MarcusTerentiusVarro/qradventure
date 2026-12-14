import type { InputHTMLAttributes } from "react";
import { commitTextValue, type TextCommitMode } from "../textFieldCommit";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (next: string | undefined) => void;
  commit?: TextCommitMode;
};

export function StudioInput({
  value,
  onValueChange,
  commit = "none",
  className = "studio-input",
  onBlur,
  ...rest
}: Props) {
  return (
    <input
      {...rest}
      className={className}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      onBlur={(e) => {
        onBlur?.(e);
        if (commit === "none") {
          return;
        }
        onValueChange(commitTextValue(e.target.value, commit));
      }}
    />
  );
}