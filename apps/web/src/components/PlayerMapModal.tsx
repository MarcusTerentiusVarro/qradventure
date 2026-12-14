import type { PlayerMapView } from "@qr-adventure/engine";
import { useState } from "react";
import { useUi } from "../clientUiSettings";
import { PlayerGeoMapPanel } from "./PlayerGeoMapPanel";
import { PlayerMapPanel } from "./PlayerMapPanel";

type Props = {
  adventureId: string;
  map: PlayerMapView;
  onClose: () => void;
};

export function PlayerMapModal({ adventureId, map, onClose }: Props) {
  const ui = useUi();
  const showGeo = map.geo_available;
  const [layer, setLayer] = useState<"floor" | "geo">("floor");

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={ui.play.mapTitle}>
      <div className="modal modal-wide">
        <header className="modal-header">
          <h2>{ui.play.mapTitle}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            {ui.play.close}
          </button>
        </header>
        {showGeo ? (
          <div className="player-map-layer-tabs" role="tablist" aria-label={ui.play.mapLayerTabs}>
            <button
              type="button"
              role="tab"
              aria-selected={layer === "floor"}
              className={`btn small${layer === "floor" ? " primary" : ""}`}
              onClick={() => setLayer("floor")}
            >
              {ui.play.mapTabFloor}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={layer === "geo"}
              className={`btn small${layer === "geo" ? " primary" : ""}`}
              onClick={() => setLayer("geo")}
            >
              {ui.play.mapTabGeo}
            </button>
          </div>
        ) : null}
        {layer === "floor" || !showGeo ? (
          <>
            <p className="player-map-lead">{ui.play.mapLead}</p>
            <PlayerMapPanel
              adventureId={adventureId}
              map={map}
              floorLabel={ui.play.mapFloor}
            />
          </>
        ) : (
          <PlayerGeoMapPanel
            map={map}
            privacyNotice={ui.play.geoPrivacyNotice}
            emptyHint={ui.play.geoMapEmpty}
            youAreHereLabel={ui.play.mapYouAreHere}
          />
        )}
      </div>
    </div>
  );
}