import type { TextareaHTMLAttributes } from "react";
import { commitTextValue, type TextCommitMode } from "../textFieldCommit";

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (next: string | undefined) => void;
  /** When `optional`, blur clears whitespace-only values. Default `required`. */
  commit?: TextCommitMode;
};

export function StudioTextarea({
  value,
  onValueChange,
  commit = "required",
  className = "studio-textarea",
  onBlur,
  ...rest
}: Props) {
  return (
    <textarea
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