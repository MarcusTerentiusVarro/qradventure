import { getDesignLayoutNode, type AdventurePackage } from "@qr-adventure/engine";
import { setDesignNodeGeo } from "../designPatch";
import { Field } from "./Field";
import { StudioTextarea } from "./StudioTextarea";
import { parseMapNodeId, sectionForMapNode } from "../mapNavigate";
import { entityHasQrMapping } from "../qrCoverage";
import { createQrMappingForTarget } from "../qrAutoMapping";
import type { GraphNodeKind } from "../adventureGraph";
import { renameEntityIdInPackage, type MapEntityKind } from "../entityRename";

type Props = {
  nodeId: string;
  pkg: AdventurePackage;
  onUpdate: (fn: (prev: AdventurePackage) => AdventurePackage) => void;
  onEntityIdChange: (kind: MapEntityKind, oldId: string, newId: string) => void;
  onOpenSection: () => void;
  onClose: () => void;
};

function renameEntityInPackage(
  pkg: AdventurePackage,
  kind: MapEntityKind,
  oldId: string,
  newId: string,
): AdventurePackage {
  if (kind === "room") {
    return renameEntityIdInPackage(
      {
        ...pkg,
        rooms: pkg.rooms.map((r) => (r.id === oldId ? { ...r, id: newId } : r)),
      },
      kind,
      oldId,
      newId,
    );
  }
  if (kind === "object") {
    return renameEntityIdInPackage(
      {
        ...pkg,
        objects: pkg.objects.map((o) => (o.id === oldId ? { ...o, id: newId } : o)),
      },
      kind,
      oldId,
      newId,
    );
  }
  if (kind === "monster") {
    return renameEntityIdInPackage(
      {
        ...pkg,
        monsters: pkg.monsters.map((m) => (m.id === oldId ? { ...m, id: newId } : m)),
      },
      kind,
      oldId,
      newId,
    );
  }
  return renameEntityIdInPackage(
    {
      ...pkg,
      items: pkg.items.map((i) => (i.id === oldId ? { ...i, id: newId } : i)),
    },
    kind,
    oldId,
    newId,
  );
}

const KIND_LABEL: Record<GraphNodeKind, string> = {
  room: "Location",
  object: "Object",
  monster: "Monster",
  item: "Item",
};

function roomTitlesForObject(pkg: AdventurePackage, objectId: string): string {
  const titles = pkg.rooms
    .filter((r) => (r.objects ?? []).includes(objectId))
    .map((r) => r.title?.trim() || r.id);
  if (titles.length === 0) {
    return "Not in any location list";
  }
  return titles.join(", ");
}

export function MapEntityEditor({
  nodeId,
  pkg,
  onUpdate,
  onEntityIdChange,
  onOpenSection,
  onClose,
}: Props) {
  const parsed = parseMapNodeId(nodeId);
  if (!parsed) {
    return null;
  }
  const { kind, entityId } = parsed;
  const sectionLabel =
    sectionForMapNode(nodeId) === "locations"
      ? "Locations"
      : sectionForMapNode(nodeId) === "objects"
        ? "Objects"
        : sectionForMapNode(nodeId) === "monsters"
          ? "Monsters"
          : "Items";

  const room = kind === "room" ? pkg.rooms.find((r) => r.id === entityId) : null;
  const object = kind === "object" ? pkg.objects.find((o) => o.id === entityId) : null;
  const monster = kind === "monster" ? pkg.monsters.find((m) => m.id === entityId) : null;
  const item = kind === "item" ? pkg.items.find((i) => i.id === entityId) : null;

  if (!room && !object && !monster && !item) {
    return null;
  }

  const title =
    room?.title ?? object?.title ?? monster?.title ?? item?.title ?? entityId;
  const showQr =
    (kind === "room" || kind === "object") && !entityHasQrMapping(pkg, kind, entityId);

  return (
    <div className="map-entity-panel panel">
      <div className="editor-head">
        <h3>{KIND_LABEL[kind]}</h3>
        <button type="button" className="btn ghost small" onClick={onClose}>
          Close
        </button>
      </div>
      <Field label="Internal id" hint="Updates map layout, passages, and QR targets when changed">
        <input
          className="studio-input mono"
          value={entityId}
          onChange={(e) => {
            const newId = e.target.value;
            const oldId = entityId;
            const mapKind = kind as MapEntityKind;
            onUpdate((p) => renameEntityInPackage(p, mapKind, oldId, newId));
            onEntityIdChange(mapKind, oldId, newId);
          }}
        />
      </Field>
      <Field label="Title">
        <input
          className="studio-input"
          value={title}
          onChange={(e) => {
            const next = e.target.value;
            onUpdate((p) => {
              if (kind === "room") {
                return {
                  ...p,
                  rooms: p.rooms.map((r) => (r.id === entityId ? { ...r, title: next } : r)),
                };
              }
              if (kind === "object") {
                return {
                  ...p,
                  objects: p.objects.map((o) => (o.id === entityId ? { ...o, title: next } : o)),
                };
              }
              if (kind === "monster") {
                return {
                  ...p,
                  monsters: p.monsters.map((m) =>
                    m.id === entityId ? { ...m, title: next } : m,
                  ),
                };
              }
              return {
                ...p,
                items: p.items.map((i) => (i.id === entityId ? { ...i, title: next } : i)),
              };
            });
          }}
        />
      </Field>
      {kind === "room" || kind === "object" || kind === "item" ? (
        <Field label="Description">
          <StudioTextarea
            rows={3}
            value={room?.description ?? object?.description ?? item?.description ?? ""}
            onValueChange={(next) => {
              const text = next ?? "";
              onUpdate((p) => {
                if (kind === "room") {
                  return {
                    ...p,
                    rooms: p.rooms.map((r) =>
                      r.id === entityId ? { ...r, description: text } : r,
                    ),
                  };
                }
                if (kind === "object") {
                  return {
                    ...p,
                    objects: p.objects.map((o) =>
                      o.id === entityId ? { ...o, description: text } : o,
                    ),
                  };
                }
                return {
                  ...p,
                  items: p.items.map((i) =>
                    i.id === entityId ? { ...i, description: next } : i,
                  ),
                };
              });
            }}
            commit={kind === "item" ? "optional" : "required"}
            placeholder="Shown to players when they interact"
          />
        </Field>
      ) : null}
      {kind === "room" ? (
        <Field
          label="Geo (optional)"
          hint="WGS84 latitude / longitude for the player real-world map layer"
        >
          <div className="map-entity-panel-stats">
            <input
              className="studio-input mono"
              type="number"
              step="any"
              placeholder="Latitude"
              value={getDesignLayoutNode(pkg, nodeId)?.geo?.lat ?? ""}
              onChange={(e) => {
                const lat = e.target.value === "" ? Number.NaN : Number(e.target.value);
                const prev = getDesignLayoutNode(pkg, nodeId)?.geo;
                const lng = prev?.lng ?? Number.NaN;
                onUpdate((p) => {
                  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                    return setDesignNodeGeo(p, nodeId, undefined);
                  }
                  return setDesignNodeGeo(p, nodeId, { lat, lng });
                });
              }}
            />
            <input
              className="studio-input mono"
              type="number"
              step="any"
              placeholder="Longitude"
              value={getDesignLayoutNode(pkg, nodeId)?.geo?.lng ?? ""}
              onChange={(e) => {
                const lng = e.target.value === "" ? Number.NaN : Number(e.target.value);
                const prev = getDesignLayoutNode(pkg, nodeId)?.geo;
                const lat = prev?.lat ?? Number.NaN;
                onUpdate((p) => {
                  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                    return setDesignNodeGeo(p, nodeId, undefined);
                  }
                  return setDesignNodeGeo(p, nodeId, { lat, lng });
                });
              }}
            />
          </div>
          {getDesignLayoutNode(pkg, nodeId)?.geo ? (
            <button
              type="button"
              className="btn ghost small"
              onClick={() => onUpdate((p) => setDesignNodeGeo(p, nodeId, undefined))}
            >
              Clear geo
            </button>
          ) : null}
        </Field>
      ) : null}
      {kind === "object" ? (
        <Field label="In locations" hint="From room.objects lists">
          <p className="studio-lead">{roomTitlesForObject(pkg, entityId)}</p>
        </Field>
      ) : null}
      {kind === "monster" && monster ? (
        <div className="map-entity-panel-stats">
          <Field label="HP">
            <input
              className="studio-input"
              type="number"
              min={1}
              value={monster.hp}
              onChange={(e) => {
                const hp = Number(e.target.value);
                if (!Number.isFinite(hp) || hp <= 0) {
                  return;
                }
                onUpdate((p) => ({
                  ...p,
                  monsters: p.monsters.map((m) => (m.id === entityId ? { ...m, hp } : m)),
                }));
              }}
            />
          </Field>
          <Field label="Damage">
            <input
              className="studio-input"
              type="number"
              min={0}
              value={monster.damage}
              onChange={(e) => {
                const damage = Number(e.target.value);
                if (!Number.isFinite(damage) || damage < 0) {
                  return;
                }
                onUpdate((p) => ({
                  ...p,
                  monsters: p.monsters.map((m) =>
                    m.id === entityId ? { ...m, damage } : m,
                  ),
                }));
              }}
            />
          </Field>
        </div>
      ) : null}
      <div className="map-entity-panel-actions">
        {showQr ? (
          <button
            type="button"
            className="btn small"
            onClick={() => {
              onUpdate(
                (p) => createQrMappingForTarget(p, kind as "room" | "object", entityId)?.pkg ?? p,
              );
            }}
          >
            Generate QR mapping
          </button>
        ) : null}
        <button type="button" className="btn small" onClick={onOpenSection}>
          Open {sectionLabel}
        </button>
      </div>
    </div>
  );
}