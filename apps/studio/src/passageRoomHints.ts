import type { AdventurePackage } from "@qr-adventure/engine";
import { listPassageLinks } from "./designPassageLinks";

/** Auto-appended line (Studio English). Stripped and re-applied when passages change. */
export const PASSAGE_HINT_SENTENCE_START = "You can go to ";

const PASSAGE_HINT_REGEX = /\n\nYou can go to [^\n]+ from here\.\s*$/;

export function stripPassageHintFromDescription(description: string): string {
  return description.replace(PASSAGE_HINT_REGEX, "").trimEnd();
}

export function formatPassageDestinationList(titles: readonly string[]): string {
  const unique = [...new Set(titles.map((t) => t.trim()).filter(Boolean))];
  if (unique.length === 0) {
    return "";
  }
  if (unique.length === 1) {
    return unique[0]!;
  }
  if (unique.length === 2) {
    return `${unique[0]} or ${unique[1]}`;
  }
  return `${unique.slice(0, -1).join(", ")}, or ${unique[unique.length - 1]}`;
}

export function buildPassageHintSentence(destinationTitles: readonly string[]): string {
  const list = formatPassageDestinationList(destinationTitles);
  if (!list) {
    return "";
  }
  return `${PASSAGE_HINT_SENTENCE_START}${list} from here.`;
}

export function outgoingPassageDestinationTitles(
  pkg: AdventurePackage,
  roomId: string,
): string[] {
  const from = `room:${roomId}`;
  return listPassageLinks(pkg)
    .filter((link) => link.from === from)
    .map((link) => {
      const toId = link.to.startsWith("room:") ? link.to.slice("room:".length) : link.to;
      const room = pkg.rooms.find((r) => r.id === toId);
      return room?.title?.trim() || toId;
    });
}

export function applyPassageHintToRoom(pkg: AdventurePackage, roomId: string): AdventurePackage {
  const room = pkg.rooms.find((r) => r.id === roomId);
  if (!room) {
    return pkg;
  }
  const base = stripPassageHintFromDescription(room.description);
  const sentence = buildPassageHintSentence(outgoingPassageDestinationTitles(pkg, roomId));
  const description = sentence ? `${base}\n\n${sentence}` : base;
  if (description === room.description) {
    return pkg;
  }
  return {
    ...pkg,
    rooms: pkg.rooms.map((r) => (r.id === roomId ? { ...r, description } : r)),
  };
}

export function syncPassageHintsForFromRooms(
  pkg: AdventurePackage,
  fromRoomIds: readonly string[],
): AdventurePackage {
  let next = pkg;
  const seen = new Set<string>();
  for (const roomId of fromRoomIds) {
    const id = roomId.trim();
    if (!id || seen.has(id)) {
      continue;
    }
    seen.add(id);
    next = applyPassageHintToRoom(next, id);
  }
  return next;
}

export function roomIdFromPassageNodeId(nodeId: string): string | null {
  if (!nodeId.startsWith("room:")) {
    return null;
  }
  const id = nodeId.slice("room:".length).trim();
  return id || null;
}