/**
 * System-wide player fog-of-war map (not per adventure).
 * Tune reveal size and marker colors here.
 */
export declare const PLAYER_MAP_CONFIG: {
    readonly reveal_radius_px: 100;
    readonly fog_color: "rgba(18, 10, 6, 0.9)";
    readonly marker: {
        readonly location_fill: "#c4a574";
        readonly location_stroke: "#5c3d12";
        readonly you_are_here_ring: "#7a221c";
    };
};
export type PlayerMapConfig = typeof PLAYER_MAP_CONFIG;
//# sourceMappingURL=player-map.d.ts.map