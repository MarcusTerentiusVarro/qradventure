/**
 * System-wide player fog-of-war map (not per adventure).
 * Tune reveal radius and marker colors here.
 */
export const PLAYER_MAP_CONFIG = {
  reveal_radius_px: 175,
  /** 0–1 edge wobble for irregular reveal blobs (player map canvas). */
  reveal_wobble: 0.24,
  /** Unrevealed areas show this (not a dimmed floor plan). */
  hidden_background: "#e6d9bc",
  hidden_background_bottom: "#d4c4a0",
  marker: {
    location_fill: "#c4a574",
    location_stroke: "#5c3d12",
    location_muted_fill: "#e2d4b8",
    location_muted_stroke: "#a8926e",
    you_are_here_fill: "#a61f18",
    you_are_here_stroke: "#3d0605",
    you_are_here_ring: "#8b1510",
  },
  /** Studio passage edge style (read-only on player map). */
  passage: {
    stroke: "#2d6a4f",
    line_width: 2.5,
    dash: [8, 4] as const,
  },
} as const;

export type PlayerMapConfig = typeof PLAYER_MAP_CONFIG;