import type { AdventurePackage } from "@qr-adventure/engine";
import { Field } from "./Field";

export function ObjectRoomPlacement({
  pkg,
  objectId,
  onChangeRooms,
}: {
  pkg: AdventurePackage;
  objectId: string;
  onChangeRooms: (fn: (rooms: AdventurePackage["rooms"]) => AdventurePackage["rooms"]) => void;
}) {
  const toggleRoom = (roomId: string, inRoom: boolean) => {
    onChangeRooms(
      pkg.rooms.map((room) => {
        if (room.id !== roomId) {
          return room;
        }
        const objects = [...(room.objects ?? [])];
        if (inRoom && !objects.includes(objectId)) {
          objects.push(objectId);
        }
        if (!inRoom) {
          const i = objects.indexOf(objectId);
          if (i >= 0) {
            objects.splice(i, 1);
          }
        }
        return { ...room, objects: objects.length > 0 ? objects : undefined };
      }),
    );
  };

  return (
    <Field label="Placed in locations" hint="Objects appear when the player is in these rooms.">
      <ul className="studio-check-list">
        {pkg.rooms.map((room) => {
          const checked = room.objects?.includes(objectId) ?? false;
          return (
            <li key={room.id}>
              <label className="studio-checkbox">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => toggleRoom(room.id, e.target.checked)}
                />
                {room.title}
              </label>
            </li>
          );
        })}
      </ul>
    </Field>
  );
}

export function RoomObjectListEditor({
  pkg,
  objectIds,
  onChange,
}: {
  pkg: AdventurePackage;
  objectIds: string[] | undefined;
  onChange: (next: string[] | undefined) => void;
}) {
  const list = objectIds ?? [];

  const toggle = (id: string) => {
    const set = new Set(list);
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    const next = [...set];
    onChange(next.length > 0 ? next : undefined);
  };

  return (
    <Field label="Objects in this location">
      {pkg.objects.length === 0 ? (
        <p className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
          No objects defined yet.
        </p>
      ) : (
        <ul className="studio-check-list">
          {pkg.objects.map((o) => (
            <li key={o.id}>
              <label className="studio-checkbox">
                <input
                  type="checkbox"
                  checked={list.includes(o.id)}
                  onChange={() => toggle(o.id)}
                />
                {o.title} <span className="mono-inline">({o.id})</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}