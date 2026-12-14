import {
  normalizeDesignDocument,
  type AdventurePackage,
  type DesignDocument,
  type DesignLayout,
  type DesignLayoutLink,
} from "@qr-adventure/engine";
import { uniqueEntityId } from "./slugId";
import { roomIdFromPassageNodeId, syncPassageHintsForFromRooms } from "./passageRoomHints";

function cloneLayout(pkg: AdventurePackage): DesignLayout {
  const layout = pkg.design?.layout;
  return {
    version: layout?.version ?? 1,
    ...(layout?.nodes ? { nodes: { ...layout.nodes } } : {}),
    ...(layout?.links ? { links: [...layout.links] } : {}),
  };
}

function applyDesign(pkg: AdventurePackage, design: DesignDocument | undefined): AdventurePackage {
  if (!design) {
    const { design: _removed, ...rest } = pkg;
    return rest as AdventurePackage;
  }
  return { ...pkg, design };
}

function withLayout(
  pkg: AdventurePackage,
  mutate: (layout: DesignLayout) => DesignLayout,
): AdventurePackage {
  const nextLayout = mutate(cloneLayout(pkg));
  const normalized = normalizeDesignDocument({
    ...(pkg.design ?? {}),
    layout: nextLayout,
  });
  return applyDesign(pkg, normalized);
}

export function passageLinkId(link: DesignLayoutLink, index: number): string {
  if (link.id?.trim()) {
    return link.id.trim();
  }
  return `passage_${index}_${link.from}_${link.to}`.replace(/:/g, "_");
}

export function listPassageLinks(pkg: AdventurePackage): DesignLayoutLink[] {
  return (pkg.design?.layout?.links ?? []).filter((l) => l.kind === "passage");
}

export function getPassageLinkById(
  pkg: AdventurePackage,
  linkId: string,
): DesignLayoutLink | null {
  const links = pkg.design?.layout?.links ?? [];
  for (const [index, link] of links.entries()) {
    if (link.kind !== "passage") {
      continue;
    }
    if (passageLinkId(link, index) === linkId || link.id === linkId) {
      return link;
    }
  }
  return null;
}

function roomNodeId(roomEntityId: string): string {
  return roomEntityId.startsWith("room:") ? roomEntityId : `room:${roomEntityId}`;
}

export function addPassageLink(
  pkg: AdventurePackage,
  fromRoomNodeId: string,
  toRoomNodeId: string,
): { pkg: AdventurePackage; linkId: string } | null {
  const from = roomNodeId(fromRoomNodeId.trim());
  const to = roomNodeId(toRoomNodeId.trim());
  if (!from.startsWith("room:") || !to.startsWith("room:")) {
    return null;
  }
  if (from === to) {
    return null;
  }
  const entityFrom = from.slice("room:".length);
  const entityTo = to.slice("room:".length);
  if (!pkg.rooms.some((r) => r.id === entityFrom) || !pkg.rooms.some((r) => r.id === entityTo)) {
    return null;
  }

  const existing = pkg.design?.layout?.links ?? [];
  if (existing.some((l) => l.kind === "passage" && l.from === from && l.to === to)) {
    return null;
  }

  const id = uniqueEntityId(pkg, `passage_${entityFrom}_${entityTo}`);
  const link: DesignLayoutLink = { id, from, to, kind: "passage" };
  const withLink = withLayout(pkg, (layout) => ({
    ...layout,
    links: [...(layout.links ?? []), link],
  }));
  const next = syncPassageHintsForFromRooms(withLink, [entityFrom]);
  return { pkg: next, linkId: id };
}

export function patchPassageLink(
  pkg: AdventurePackage,
  linkId: string,
  patch: Pick<DesignLayoutLink, "label" | "note">,
): AdventurePackage {
  return withLayout(pkg, (layout) => {
    const links = (layout.links ?? []).map((link, index) => {
      if (link.kind !== "passage" || passageLinkId(link, index) !== linkId) {
        return link;
      }
      return {
        ...link,
        ...(patch.label !== undefined ? { label: patch.label } : {}),
        ...(patch.note !== undefined ? { note: patch.note } : {}),
      };
    });
    return { ...layout, links };
  });
}

export function removePassageLink(pkg: AdventurePackage, linkId: string): AdventurePackage {
  const existing = getPassageLinkById(pkg, linkId);
  const fromRoomId = existing ? roomIdFromPassageNodeId(existing.from) : null;
  const withLink = withLayout(pkg, (layout) => {
    const links = (layout.links ?? []).filter(
      (link, index) => link.kind !== "passage" || passageLinkId(link, index) !== linkId,
    );
    return { ...layout, links: links.length > 0 ? links : undefined };
  });
  if (!fromRoomId) {
    return withLink;
  }
  return syncPassageHintsForFromRooms(withLink, [fromRoomId]);
}