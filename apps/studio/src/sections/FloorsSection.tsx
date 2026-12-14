import type { DesignFloor } from "@qr-adventure/engine";
import { Field } from "../components/Field";
import {
  DEFAULT_FLOOR_ID,
  addFloor,
  ensureDefaultFloor,
  listFloors,
  removeFloor,
  updateFloor,
} from "../designFloors";
import { clearFloorPlanPreview, resolveFloorPlanSrc, setFloorPlanPreview } from "../floorPlanUrl";
import { useProject } from "../projectContext";

function FloorFields({
  floor,
  onPatch,
}: {
  floor: DesignFloor;
  onPatch: (id: string, patch: Partial<DesignFloor>) => void;
}) {
  return (
    <>
      <Field label="Floor id">
        <input
          className="studio-input mono"
          value={floor.id}
          onChange={(e) => onPatch(floor.id, { id: e.target.value })}
        />
      </Field>
      <Field label="Title">
        <input
          className="studio-input"
          value={floor.title ?? ""}
          onChange={(e) => onPatch(floor.id, { title: e.target.value })}
        />
      </Field>
      <Field label="Reference width (px)">
        <input
          className="studio-input"
          type="number"
          min={100}
          value={floor.width ?? 1200}
          onChange={(e) => onPatch(floor.id, { width: Number(e.target.value) })}
        />
      </Field>
      <Field label="Reference height (px)">
        <input
          className="studio-input"
          type="number"
          min={100}
          value={floor.height ?? 800}
          onChange={(e) => onPatch(floor.id, { height: Number(e.target.value) })}
        />
      </Field>
    </>
  );
}

export function FloorsSection() {
  const { pkg, updatePackage } = useProject();
  const floors = listFloors(pkg);
  const adventureId = pkg.adventure.id;

  const startFloors = () => {
    updatePackage((p) => (floors.length === 0 ? ensureDefaultFloor(p) : addFloor(p, `Floor ${floors.length + 1}`)));
  };

  const patchFloor = (floorId: string, patch: Partial<DesignFloor>) => {
    updatePackage((p) => updateFloor(p, floorId, patch));
  };

  const onPickImage = (floorId: string, file: File | null) => {
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFloorPlanPreview(floorId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    patchFloor(floorId, { image: `plans/${file.name}` });
  };

  return (
    <div className="studio-workspace-inner">
      <div className="list-panel-head">
        <h2>Map floors</h2>
        <button type="button" className="btn small" onClick={startFloors}>
          {floors.length === 0 ? "Enable floor plans" : "Add floor"}
        </button>
      </div>
      <p className="studio-lead">
        Floor plans live in <code>design.floors</code>. Put images under{" "}
        <code>adventures/&lt;id&gt;/plans/</code> and run{" "}
        <code>npm run sync-adventures</code>. Node positions use normalized 0–1 coords per
        floor.
      </p>
      {floors.length === 0 ? (
        <p className="muted-inline">
          No floors yet — the world map shows all entities on one canvas. Enable floors to add
          backgrounds and filter by level.
        </p>
      ) : null}
      <ul className="floor-list">
        {floors.map((floor) => {
          const preview = resolveFloorPlanSrc(adventureId, floor.image, floor.id);
          return (
            <li key={floor.id} className="panel floor-row">
              <FloorFields floor={floor} onPatch={patchFloor} />
              <Field label="Plan image path">
                <input
                  className="studio-input mono"
                  value={floor.image ?? ""}
                  onChange={(e) => patchFloor(floor.id, { image: e.target.value })}
                  placeholder="plans/ground.svg"
                />
              </Field>
              <Field label="Upload preview (session)">
                <input
                  type="file"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp"
                  onChange={(e) => onPickImage(floor.id, e.target.files?.[0] ?? null)}
                />
                <p className="muted-inline fine-print">
                  Sets the path to <code>plans/&lt;filename&gt;</code> — copy the file into your
                  adventure folder before sync.
                </p>
              </Field>
              {preview ? (
                <img src={preview} alt="" className="floor-thumb" />
              ) : (
                <p className="muted-inline">No preview — check path and sync, or upload once.</p>
              )}
              <button
                type="button"
                className="btn ghost small"
                onClick={() => clearFloorPlanPreview(floor.id)}
              >
                Clear session preview
              </button>
              <button
                type="button"
                className="btn ghost small danger-text"
                disabled={floor.id === DEFAULT_FLOOR_ID && floors.length <= 1}
                onClick={() => updatePackage((p) => removeFloor(p, floor.id))}
              >
                Remove floor
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}