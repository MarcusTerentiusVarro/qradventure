import { useState } from "react";
import type { RoomDefinition, RoomRandomEncounter } from "@qr-adventure/engine";
import { EntityList } from "../components/EntityList";
import { DescriptionVariantsEditor } from "../components/DescriptionVariantsEditor";
import { EventIdListEditor } from "../components/EventIdPicker";
import { RoomObjectListEditor } from "../components/ObjectRoomPlacement";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { ensureDesignNodePosition } from "../designPatch";
import { useMapEntityFocus } from "../hooks/useMapEntityFocus";
import { renameEntityIdInPackage } from "../entityRename";
import { ensureHospitalSupport } from "../hospitalSetup";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { createQrMappingForTarget } from "../qrAutoMapping";
import { entityHasQrMapping } from "../qrCoverage";
import { uniqueEntityId } from "../slugId";
import { PLACEHOLDER_HINT_FOE_ROOM } from "../placeholderHints";

export function LocationsSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage, remapMapFocusAfterEntityRename } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(pkg.rooms[0]?.id ?? null);
  useMapEntityFocus("room", setSelectedId);

  const selected = pkg.rooms.find((r) => r.id === selectedId) ?? null;
  const selectedHasQr = selected ? entityHasQrMapping(pkg, "room", selected.id) : true;

  const addRoom = () => {
    const title = "New location";
    const id = uniqueEntityId(pkg, `${title}_${pkg.rooms.length + 1}`);
    const room: RoomDefinition = { id, title, description: "" };
    updatePackage((p) =>
      ensureDesignNodePosition({ ...p, rooms: [...p.rooms, room] }, `room:${id}`),
    );
    setSelectedId(id);
  };

  const updateRoom = (patch: Partial<RoomDefinition>) => {
    if (!selectedId) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      rooms: p.rooms.map((r) => (r.id === selectedId ? { ...r, ...patch } : r)),
    }));
  };

  const setRandomEncounter = (next: RoomRandomEncounter | undefined) => {
    updateRoom({ random_encounter: next });
  };

  const patchRandomEncounter = (patch: Partial<RoomRandomEncounter>) => {
    if (!selected) {
      return;
    }
    const base: RoomRandomEncounter = selected.random_encounter ?? {
      monster: pkg.monsters[0]?.id ?? "",
      chance_per_mille: 300,
      linger_timer: pkg.timers[0]?.id ?? "",
      active_flag: "random_foe_here",
      gone_flag: "random_foe_gone",
    };
    setRandomEncounter({ ...base, ...patch });
  };

  const removeRoom = () => {
    if (!selectedId || pkg.rooms.length <= 1) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      rooms: p.rooms.filter((r) => r.id !== selectedId),
    }));
    setSelectedId(pkg.rooms.find((r) => r.id !== selectedId)?.id ?? null);
  };

  return (
    <div className="studio-workspace-inner studio-split">
      <EntityList
        title={ui.nav.locations}
        items={pkg.rooms.map((r) => ({ id: r.id, title: r.title }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAdd={addRoom}
      />

      {selected ? (
        <div className="studio-form panel">
          <div className="editor-head">
            <h3>Edit location</h3>
            <button
              type="button"
              className="btn ghost small danger-text"
              disabled={pkg.rooms.length <= 1}
              onClick={removeRoom}
            >
              Remove
            </button>
          </div>
          <Field label="Name">
            <input
              className="studio-input"
              value={selected.title}
              onChange={(e) => updateRoom({ title: e.target.value })}
            />
          </Field>
          {!selectedHasQr ? (
            <div className="studio-inline-notice panel">
              <p className="muted-inline">
                This location has no QR mapping yet — players cannot scan it in the game.
              </p>
              <button
                type="button"
                className="btn small primary"
                onClick={() => {
                  updatePackage((p) => createQrMappingForTarget(p, "room", selected.id)?.pkg ?? p);
                }}
              >
                Generate QR mapping
              </button>
              <p className="muted-inline fine-print">
                Creates <code>qr_mappings</code> id + scan code (edit under QR codes). Use
                Download QR ZIP there for printable images.
              </p>
            </div>
          ) : null}
          <Field label="Internal id">
            <input
              className="studio-input mono"
              value={selected.id}
              onChange={(e) => {
                const newId = e.target.value;
                const oldId = selected.id;
                updatePackage((p) =>
                  renameEntityIdInPackage(
                    {
                      ...p,
                      rooms: p.rooms.map((r) => (r.id === oldId ? { ...r, id: newId } : r)),
                    },
                    "room",
                    oldId,
                    newId,
                  ),
                );
                remapMapFocusAfterEntityRename("room", oldId, newId);
                setSelectedId(newId);
              }}
            />
          </Field>
          <Field label="Player description">
            <StudioTextarea
              rows={5}
              value={selected.description}
              onValueChange={(description) =>
                updateRoom({ description: description ?? "" })
              }
            />
          </Field>
          <Field label="Image file" hint="File in the adventure images/ folder (e.g. hall.svg).">
            <input
              className="studio-input"
              value={selected.image ?? ""}
              onChange={(e) => updateRoom({ image: e.target.value || undefined })}
            />
          </Field>
          <Field
            label="Hospital / recovery"
            hint="After defeat, players must scan this location’s QR to heal. Only one per adventure."
          >
            <label className="studio-checkbox">
              <input
                type="checkbox"
                checked={pkg.adventure.hospital_room === selected.id}
                onChange={(e) => {
                  const checked = e.target.checked;
                  updatePackage((p) => {
                    if (checked) {
                      return ensureHospitalSupport(p, selected.id);
                    }
                    if (p.adventure.hospital_room !== selected.id) {
                      return p;
                    }
                    const { hospital_room: _removed, ...adventureRest } = p.adventure;
                    return { ...p, adventure: adventureRest };
                  });
                }}
              />
              This location is the hospital
            </label>
          </Field>

          <RoomObjectListEditor
            pkg={pkg}
            objectIds={selected.objects}
            onChange={(objects) => updateRoom({ objects })}
          />

          <EventIdListEditor
            pkg={pkg}
            label="Entry events"
            hint="Run when the player scans this location’s QR (in order)."
            ids={selected.entry_events}
            onChange={(entry_events) => updateRoom({ entry_events })}
          />

          <Field label="Room puzzle" hint="Puzzle shown while in this location (no object focused).">
            <select
              className="studio-input"
              value={selected.puzzle ?? ""}
              onChange={(e) => updateRoom({ puzzle: e.target.value || undefined })}
            >
              <option value="">None</option>
              {pkg.puzzles.map((pu) => (
                <option key={pu.id} value={pu.id}>
                  {pu.id}
                </option>
              ))}
            </select>
          </Field>

          <DescriptionVariantsEditor
            pkg={pkg}
            variants={selected.description_variants}
            onChange={(description_variants) => updateRoom({ description_variants })}
          />

          <Field label="Requires condition" hint="Leave empty if always enterable.">
            <select
              className="studio-input"
              value={selected.required_condition ?? ""}
              onChange={(e) =>
                updateRoom({ required_condition: e.target.value || undefined })
              }
            >
              <option value="">Always available</option>
              {pkg.conditions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Blocking monster"
            hint="Fights (or retreat) before the player can use this location. Shown on the world map as “blocks”."
          >
            <select
              className="studio-input"
              value={selected.blocking_encounter ?? ""}
              onChange={(e) =>
                updateRoom({ blocking_encounter: e.target.value || undefined })
              }
            >
              <option value="">None</option>
              {pkg.monsters.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.id})
                </option>
              ))}
            </select>
          </Field>

          {selected.blocking_encounter || selected.random_encounter ? (
            <Field
              label="Objects blocked by monster"
              hint={PLACEHOLDER_HINT_FOE_ROOM}
            >
              <StudioTextarea
                rows={3}
                commit="optional"
                value={selected.object_monster_blocked_message ?? ""}
                onValueChange={(object_monster_blocked_message) =>
                  updateRoom({ object_monster_blocked_message })
                }
              />
            </Field>
          ) : null}

          <div className="studio-form-section">
            <h4 className="studio-subhead">Random encounter</h4>
            <p className="studio-field-hint studio-form-section-lead">
              Optional foe that may appear when the player scans this location’s QR. Chance is
              per mille (0–999): 300 ≈ 30% each visit while the encounter can still trigger.
            </p>
            <Field label="Monster">
              <select
                className="studio-input"
                value={selected.random_encounter?.monster ?? ""}
                onChange={(e) => {
                  const monster = e.target.value;
                  if (!monster) {
                    setRandomEncounter(undefined);
                    return;
                  }
                  if (selected.random_encounter) {
                    patchRandomEncounter({ monster });
                  } else {
                    const slug = monster.replace(/[^a-z0-9]+/gi, "_");
                    setRandomEncounter({
                      monster,
                      chance_per_mille: 300,
                      linger_timer: pkg.timers[0]?.id ?? `${slug}_linger`,
                      active_flag: `${slug}_here`,
                      gone_flag: `${slug}_gone`,
                      defeated_flag: `${slug}_defeated`,
                    });
                  }
                }}
              >
                <option value="">None</option>
                {pkg.monsters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.id})
                  </option>
                ))}
              </select>
            </Field>

            {selected.random_encounter ? (
              <>
                <Field
                  label="Spawn chance (‰)"
                  hint={`${((selected.random_encounter.chance_per_mille ?? 300) / 10).toFixed(1)}% if set to ${selected.random_encounter.chance_per_mille ?? 300}. Default in play is 300 (30%).`}
                >
                  <input
                    className="studio-input mono"
                    type="number"
                    min={0}
                    max={999}
                    value={selected.random_encounter.chance_per_mille ?? 300}
                    onChange={(e) => {
                      const raw = Number.parseInt(e.target.value, 10);
                      const chance_per_mille = Number.isFinite(raw)
                        ? Math.min(999, Math.max(0, raw))
                        : 300;
                      patchRandomEncounter({ chance_per_mille });
                    }}
                  />
                </Field>
                <Field label="Linger timer" hint="After retreat, foe keeps appearing until this timer ends.">
                  <select
                    className="studio-input"
                    value={selected.random_encounter.linger_timer}
                    onChange={(e) => patchRandomEncounter({ linger_timer: e.target.value })}
                  >
                    {pkg.timers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id}
                      </option>
                    ))}
                  </select>
                </Field>
                {pkg.timers.length === 0 ? (
                  <p className="studio-field-hint" style={{ fontStyle: "normal", margin: 0 }}>
                    Create a linger timer under Timers in the sidebar, then select it here.
                  </p>
                ) : null}
                <Field label="Active flag">
                  <input
                    className="studio-input mono"
                    value={selected.random_encounter.active_flag}
                    onChange={(e) => patchRandomEncounter({ active_flag: e.target.value })}
                  />
                </Field>
                <Field label="Gone flag">
                  <input
                    className="studio-input mono"
                    value={selected.random_encounter.gone_flag}
                    onChange={(e) => patchRandomEncounter({ gone_flag: e.target.value })}
                  />
                </Field>
                <Field label="Defeated flag" hint="Optional; stops random spawns after victory.">
                  <input
                    className="studio-input mono"
                    value={selected.random_encounter.defeated_flag ?? ""}
                    onChange={(e) =>
                      patchRandomEncounter({ defeated_flag: e.target.value || undefined })
                    }
                  />
                </Field>
              </>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="studio-lead">Select a location to edit.</p>
      )}
    </div>
  );
}