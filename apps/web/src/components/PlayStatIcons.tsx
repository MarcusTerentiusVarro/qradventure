import type { ReactNode } from "react";

const statIconProps = {
  width: 17,
  height: 17,
  viewBox: "0 0 24 24",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true as const,
};

/** Health points */
export function IconStatHp() {
  return (
    <svg {...statIconProps} className="play-stat-icon play-stat-icon--hp">
      <path
        d="M12 20.25S5.5 15.5 4 11.5C2.75 8.25 5 5.25 8.25 5.25c1.65 0 2.95.85 3.75 2 .8-1.15 2.1-2 3.75-2C18.75 5.25 21 8.25 19.75 11.5 18.25 15.5 12 20.25 12 20.25Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Combat damage — crossed swords */
export function IconStatDamage() {
  return (
    <svg {...statIconProps} className="play-stat-icon play-stat-icon--damage">
      <path
        d="M7 5.5 17 18.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7.8 6.3 6.2 7.2M7.8 6.3 9.1 7.6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M17 5.5 7 18.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M16.2 6.3 17.8 7.2M16.2 6.3 14.9 7.6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Adventure score */
export function IconStatScore() {
  return (
    <svg {...statIconProps} className="play-stat-icon play-stat-icon--score">
      <path
        d="M12 3.5 13.55 8.5 18.75 8.5 14.6 11.5 16.15 16.5 12 13.5 7.85 16.5 9.4 11.5 5.25 8.5 10.45 8.5Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type PlayStatItemProps = {
  label: string;
  value: number;
  icon: ReactNode;
};

export function PlayStatItem({ label, value, icon }: PlayStatItemProps) {
  return (
    <span className="play-stat" title={label} aria-label={`${label} ${value}`}>
      {icon}
      <span className="play-stat-value">{value}</span>
    </span>
  );
}