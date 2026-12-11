import { ViewportPortal } from "@xyflow/react";
import type { AdventurePackage } from "@qr-adventure/engine";
import { memo, useMemo } from "react";
import { getFloorPlanBackdrop } from "../mapFlow";

function FloorPlanBackdropComponent({
  pkg,
  floorId,
}: {
  pkg: AdventurePackage;
  floorId: string;
}) {
  const backdrop = useMemo(() => getFloorPlanBackdrop(pkg, floorId), [pkg, floorId]);
  if (!backdrop) {
    return null;
  }
  return (
    <ViewportPortal>
      <div
        className="map-floor-plan-backdrop"
        style={{ width: backdrop.width, height: backdrop.height }}
      >
        <img src={backdrop.src} alt="" draggable={false} className="map-floor-plan-img" />
      </div>
    </ViewportPortal>
  );
}

export const FloorPlanBackdrop = memo(FloorPlanBackdropComponent);