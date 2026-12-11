export type ValidationSeverity = "error" | "warning";

export interface ValidationIssue {
  code: string;
  message: string;
  /** Defaults to "error" (blocks player install). Warnings are shown as notes only. */
  severity?: ValidationSeverity;
  /** Studio: short pointer to where to fix this in the editor. */
  hint?: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export class AdventureValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(issues.map((i) => `[${i.code}] ${i.message}`).join("\n"));
    this.name = "AdventureValidationError";
    this.issues = issues;
  }
}