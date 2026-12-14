import type { ReactNode, SVGProps } from "react";

export const MAP_ROLE_BADGE_SIZE_PX = 15;

function BadgeShell({
  className,
  title,
  children,
}: {
  className: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <span className={`map-entity-role-badge ${className}`} title={title} aria-hidden>
      {children}
    </span>
  );
}

/** “Starting location” — reads clearly at 15px (flag-style icons do not). */
function EntryHomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden {...props}>
      <path fill="currentColor" d="M8 2 2.5 7V14h3.5V9.5h4V14H13.5V7 8 2z" />
    </svg>
  );
}

function HospitalCrossIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M6.6 3h2.8v2.6H12v2.8H9.4V11H6.6V8.4H4V5.6h2.6V3z"
      />
    </svg>
  );
}

export function MapRoomRoleBadges({
  entry,
  hospital,
  entryTitle,
  hospitalTitle,
}: {
  entry: boolean;
  hospital: boolean;
  entryTitle: string;
  hospitalTitle: string;
}) {
  if (!entry && !hospital) {
    return null;
  }
  return (
    <>
      {entry ? (
        <BadgeShell className="role-entry" title={entryTitle}>
          <EntryHomeIcon />
        </BadgeShell>
      ) : null}
      {hospital ? (
        <BadgeShell className="role-hospital" title={hospitalTitle}>
          <HospitalCrossIcon />
        </BadgeShell>
      ) : null}
    </>
  );
}

/** Legend / static preview (same visuals as on-map badges). */
export function MapRoomRoleLegendBadge({
  role,
  label,
}: {
  role: "entry" | "hospital";
  label: string;
}) {
  return (
    <span className="graph-legend-item map-role-legend-item">
      <span className={`map-entity-role-badge role-${role} map-role-legend-sample`}>
        {role === "entry" ? <EntryHomeIcon /> : <HospitalCrossIcon />}
      </span>
      {label}
    </span>
  );
}