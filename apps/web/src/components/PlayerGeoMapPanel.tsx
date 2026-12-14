import type { PlayerMapView } from "@qr-adventure/engine";
import { PLAYER_MAP_CONFIG } from "@qr-adventure/engine";
import L from "leaflet";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type Props = {
  map: PlayerMapView;
  privacyNotice: string;
  emptyHint: string;
  youAreHereLabel: string;
};

export function PlayerGeoMapPanel({ map, privacyNotice, emptyHint, youAreHereLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const hasMarkers = map.geo_markers.length > 0;

  useEffect(() => {
    if (!hasMarkers) {
      return;
    }
    const el = containerRef.current;
    if (!el) {
      return;
    }
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
    const leaf = L.map(el, { zoomControl: true, attributionControl: true });
    mapRef.current = leaf;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(leaf);

    const bounds: L.LatLngExpression[] = [];
    const markerColors = PLAYER_MAP_CONFIG.marker;

    for (const m of map.geo_markers) {
      const color = m.is_current
        ? markerColors.you_are_here_fill
        : m.muted
          ? markerColors.location_muted_fill
          : markerColors.location_fill;
      const circle = L.circleMarker([m.lat, m.lng], {
        radius: m.is_current ? 11 : 8,
        fillColor: color,
        color: m.is_current ? markerColors.you_are_here_stroke : markerColors.location_stroke,
        weight: 2,
        fillOpacity: 0.92,
      });
      circle.bindTooltip(m.is_current ? `${m.title} (${youAreHereLabel})` : m.title, {
        permanent: false,
        direction: "top",
      });
      circle.addTo(leaf);
      bounds.push([m.lat, m.lng]);
    }

    if (bounds.length >= 2) {
      leaf.fitBounds(L.latLngBounds(bounds), { padding: [28, 28], maxZoom: 17 });
    } else if (bounds.length === 1) {
      leaf.setView(bounds[0]!, 16);
    }

    return () => {
      leaf.remove();
      mapRef.current = null;
    };
  }, [hasMarkers, map.geo_markers, youAreHereLabel]);

  if (!hasMarkers) {
    return (
      <div className="player-geo-map-empty">
        <p className="room-text">{emptyHint}</p>
        <p className="muted-inline player-geo-privacy">{privacyNotice}</p>
      </div>
    );
  }

  return (
    <div className="player-geo-map-panel">
      <p className="muted-inline player-geo-privacy">{privacyNotice}</p>
      <div ref={containerRef} className="player-geo-map-container" role="img" aria-label="Geo map" />
    </div>
  );
}