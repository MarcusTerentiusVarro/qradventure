import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { GraphNodeKind } from "../adventureGraph";
import { useStudioUi } from "../studioLocale";
import { MapRoomRoleBadges } from "./MapRoomRoleBadge";

export type MapEntityNodeData = {
  label: string;
  kind: GraphNodeKind;
  size: number;
  hasQr: boolean;
  compactLabels?: boolean;
  roomEntry?: boolean;
  roomHospital?: boolean;
};

function kindLabel(kind: GraphNodeKind): string {
  return kind;
}

function MapEntityNodeComponent({ data, selected }: NodeProps<MapEntityNodeData>) {
  const ui = useStudioUi();
  const size = data.size;
  return (
    <div
      className={`map-entity-node kind-${data.kind}${selected ? " selected" : ""}`}
      style={{ width: size, height: size }}
      title={data.label}
    >
      {/* React Flow v13+ requires handles (and node dimensions) before edges render */}
      <Handle type="target" position={Position.Top} className="map-flow-handle" />
      <Handle type="target" position={Position.Left} className="map-flow-handle" />
      <Handle type="source" position={Position.Right} className="map-flow-handle" />
      <Handle type="source" position={Position.Bottom} className="map-flow-handle" />
      <span className="map-entity-kind">{kindLabel(data.kind)}</span>
      {data.compactLabels ? null : <span className="map-entity-label">{data.label}</span>}
      {data.kind === "room" ? (
        <MapRoomRoleBadges
          entry={data.roomEntry === true}
          hospital={data.roomHospital === true}
          entryTitle={ui.map.roleEntry}
          hospitalTitle={ui.map.roleHospital}
        />
      ) : null}
      {(data.kind === "room" || data.kind === "object") && !data.hasQr ? (
        <span className="map-entity-qr-badge" title="No QR mapping yet">
          no QR
        </span>
      ) : null}
    </div>
  );
}

export const MapEntityNode = memo(MapEntityNodeComponent);