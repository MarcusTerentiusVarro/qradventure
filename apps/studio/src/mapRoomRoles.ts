import type { AdventurePackage } from "@qr-adventure/engine";

export type RoomMapRoles = {
  entry: boolean;
  hospital: boolean;
};

export function roomMapRoles(pkg: AdventurePackage, roomId: string): RoomMapRoles {
  const entry = pkg.adventure.entry_room === roomId;
  const hospital = pkg.adventure.hospital_room === roomId;
  return { entry, hospital };
}