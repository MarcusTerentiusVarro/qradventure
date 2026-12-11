import type { AdventurePackage, QrMappingTarget } from "@qr-adventure/engine";
import { renameDesignLayoutNodeId } from "./designPatch";

export type MapEntityKind = "room" | "object" | "monster" | "item";

function parseQrTarget(target: AdventurePackage["qr_mappings"][0]["target"]): QrMappingTarget {
  if (typeof target === "string") {
    return { type: "room", id: target };
  }
  return target;
}

/**
 * After changing an entity's internal id in a sidebar section, keep the world map,
 * passages, and QR mappings consistent (design.layout node keys, links, targets).
 */
export function renameEntityIdInPackage(
  pkg: AdventurePackage,
  kind: MapEntityKind,
  oldEntityId: string,
  newEntityId: string,
): AdventurePackage {
  const oldId = oldEntityId.trim();
  const newId = newEntityId.trim();
  if (!oldId || !newId || oldId === newId) {
    return pkg;
  }

  let next = renameDesignLayoutNodeId(pkg, kind, oldId, newId);

  next = {
    ...next,
    qr_mappings: next.qr_mappings.map((m) => {
      const t = parseQrTarget(m.target);
      if (t.type === kind && t.id === oldId) {
        return { ...m, target: { ...t, id: newId } };
      }
      return m;
    }),
  };

  if (kind === "room") {
    next = {
      ...next,
      adventure: {
        ...next.adventure,
        ...(next.adventure.entry_room === oldId ? { entry_room: newId } : {}),
        ...(next.adventure.hospital_room === oldId ? { hospital_room: newId } : {}),
      },
    };
  }

  if (kind === "object") {
    next = {
      ...next,
      rooms: next.rooms.map((r) => ({
        ...r,
        objects: (r.objects ?? []).map((oid) => (oid === oldId ? newId : oid)),
      })),
    };
  }

  if (kind === "monster") {
    next = {
      ...next,
      rooms: next.rooms.map((r) => {
        let room = r;
        if (room.blocking_encounter === oldId) {
          room = { ...room, blocking_encounter: newId };
        }
        if (room.random_encounter?.monster === oldId) {
          room = {
            ...room,
            random_encounter: { ...room.random_encounter, monster: newId },
          };
        }
        return room;
      }),
    };
  }

  if (kind === "item") {
    next = {
      ...next,
      events: next.events.map((e) => ({
        ...e,
        actions: e.actions.map((a) => {
          if (a.type !== "add_item") {
            return a;
          }
          const item = (a.parameters as { item?: string })?.item;
          if (item !== oldId) {
            return a;
          }
          return {
            ...a,
            parameters: { ...a.parameters, item: newId },
          };
        }),
      })),
    };
  }

  return next;
}