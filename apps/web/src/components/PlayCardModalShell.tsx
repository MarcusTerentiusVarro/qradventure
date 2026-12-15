import type { ReactNode } from "react";

type PlayCardModalShellProps = {
  title: string;
  titleId: string;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
  /** Wider dialog (map, help). */
  wide?: boolean;
  align?: "top" | "center" | "end";
  bodyClassName?: string;
};

export function PlayCardModalShell({
  title,
  titleId,
  onClose,
  closeLabel,
  children,
  wide,
  align = "center",
  bodyClassName,
}: PlayCardModalShellProps) {
  const alignClass =
    align === "top"
      ? "play-card-modal-backdrop--top"
      : align === "end"
        ? "play-card-modal-backdrop--end"
        : "play-card-modal-backdrop--center";

  return (
    <div
      className={`modal-backdrop play-card-modal-backdrop ${alignClass}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className={`play-card-modal${wide ? " play-card-modal--wide" : ""}`}>
        <div className="play-card-modal__inner">
          <header className="play-card-modal__header">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="play-card-modal__close btn ghost" onClick={onClose}>
              {closeLabel}
            </button>
          </header>
          <div
            className={
              bodyClassName ? `play-card-modal__body ${bodyClassName}` : "play-card-modal__body"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}