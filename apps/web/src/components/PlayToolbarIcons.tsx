import type { ReactNode } from "react";

const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true as const,
};

export function IconInventorySack() {
  return (
    <svg {...iconProps} className="play-toolbar-icon-sack" width={26} height={26}>
      {/* Cloth bag resting on a flat surface (wide flat base) */}
      <path
        d="M12 7.1Q9.3 8.2 8.25 10.4C7.35 12.3 7.35 16 8.4 17.95H15.6C16.65 16 16.65 12.3 15.75 10.4Q14.7 8.2 12 7.1Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.15 10.1Q12 11.15 14.85 10.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M6.75 18.45H17.25"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconMap() {
  return (
    <svg {...iconProps}>
      <path
        d="M8 4l4 2 4-2v16l-4 2-4-2-4 2V4z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M12 6v16M8 4v16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function IconHelp() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M9.5 9.25a2.75 2.75 0 0 1 5 1.35c0 1.65-2.5 2.15-2.5 3.65"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.25" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconMenu() {
  return (
    <svg {...iconProps}>
      <path d="M5 7h14" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path d="M5 12h14" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path d="M5 17h14" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

type ToolbarIconButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  badge?: number;
  /** Card play header chrome (default: legacy top bar). */
  variant?: "toolbar" | "card";
};

export function PlayToolbarIconButton({
  label,
  onClick,
  disabled,
  children,
  badge,
  variant = "toolbar",
}: ToolbarIconButtonProps) {
  const isCard = variant === "card";
  return (
    <button
      type="button"
      className={isCard ? "card-tool" : "play-toolbar-icon-btn"}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
      {badge != null && badge > 0 ? (
        <span className={isCard ? "badge" : "play-toolbar-badge"} aria-hidden="true">
          {badge}
        </span>
      ) : null}
    </button>
  );
}