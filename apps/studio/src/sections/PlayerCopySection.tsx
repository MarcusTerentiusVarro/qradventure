import type { AdventurePackage, RoomDefinition } from "@qr-adventure/engine";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import type { TextCommitMode } from "../textFieldCommit";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";
import { useMemo, useState } from "react";

function CopyField({
  label,
  hint,
  value,
  rows = 3,
  commit = "required",
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  rows?: number;
  commit?: TextCommitMode;
  onChange: (next: string | undefined) => void;
}) {
  return (
    <Field label={label} hint={hint}>
      <StudioTextarea rows={rows} value={value} commit={commit} onValueChange={onChange} />
    </Field>
  );
}

function patchRoom(
  pkg: AdventurePackage,
  roomId: string,
  patch: Partial<RoomDefinition>,
): AdventurePackage {
  return {
    ...pkg,
    rooms: pkg.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
  };
}

export function PlayerCopySection() {
  const ui = useStudioUi();
  const { pkg, updatePackage } = useProject();
  const [onlyOrphaned, setOnlyOrphaned] = useState(false);

  const timerBlockedConditions = useMemo(
    () => pkg.conditions.filter((c) => c.type === "timer_active"),
    [pkg.conditions],
  );

  const showAdventureMeta = !onlyOrphaned;
  const showRoomDescriptions = !onlyOrphaned;
  const showObjectDescriptions = !onlyOrphaned;
  const showItems = !onlyOrphaned;
  const showPuzzles = !onlyOrphaned;

  return (
    <div className="studio-workspace-inner player-copy-section">
      <h2>{ui.sections.copy.title}</h2>
      <p className="studio-lead">{ui.sections.copy.lead}</p>

      <label className="studio-checkbox player-copy-filter">
        <input
          type="checkbox"
          checked={onlyOrphaned}
          onChange={(e) => setOnlyOrphaned(e.target.checked)}
        />
        <span>{ui.sections.copy.onlyOrphaned}</span>
      </label>

      <section className="panel player-copy-group">
        <h3 className="studio-subhead">Combat &amp; hospital</h3>
        <CopyField
          label="Encounter hint (fight / retreat)"
          hint="Shown below the foe presence text. Leave empty for Hungarian/English default."
          value={pkg.adventure.encounter_hint ?? ""}
          rows={2}
          commit="optional"
          onChange={(encounter_hint) =>
            updatePackage((p) => ({
              ...p,
              adventure: { ...p.adventure, encounter_hint },
            }))
          }
        />
        <CopyField
          label="After defeat (main panel)"
          hint="While the player must reach the hospital. Default is engine text if empty."
          value={pkg.adventure.death_recovery_message ?? ""}
          rows={3}
          commit="optional"
          onChange={(death_recovery_message) =>
            updatePackage((p) => ({
              ...p,
              adventure: { ...p.adventure, death_recovery_message },
            }))
          }
        />
        <CopyField
          label="Hospital redirect (status / blocks)"
          hint="When scanning non-hospital QR while injured. Default is engine text if empty."
          value={pkg.adventure.needs_hospital_message ?? ""}
          rows={2}
          commit="optional"
          onChange={(needs_hospital_message) =>
            updatePackage((p) => ({
              ...p,
              adventure: { ...p.adventure, needs_hospital_message },
            }))
          }
        />
      </section>

      <section className="panel player-copy-group">
        <h3 className="studio-subhead">Monsters</h3>
        {pkg.monsters.length === 0 ? (
          <p className="studio-field-hint">No monsters.</p>
        ) : (
          pkg.monsters.map((m) => (
            <div key={m.id} className="player-copy-entity">
              <p className="player-copy-entity-title">
                {m.title} ({m.id})
              </p>
              <CopyField
                label="Presence (blocking / encounter)"
                value={m.presence_description ?? ""}
                rows={2}
                commit="optional"
                onChange={(presence_description) =>
                  updatePackage((p) => ({
                    ...p,
                    monsters: p.monsters.map((x) =>
                      x.id === m.id ? { ...x, presence_description } : x,
                    ),
                  }))
                }
              />
              <CopyField
                label="After defeat (room note)"
                value={m.defeated_description ?? ""}
                rows={2}
                commit="optional"
                onChange={(defeated_description) =>
                  updatePackage((p) => ({
                    ...p,
                    monsters: p.monsters.map((x) =>
                      x.id === m.id ? { ...x, defeated_description } : x,
                    ),
                  }))
                }
              />
              <CopyField
                label="Retreat message"
                value={m.retreat_message ?? ""}
                rows={2}
                commit="optional"
                onChange={(retreat_message) =>
                  updatePackage((p) => ({
                    ...p,
                    monsters: p.monsters.map((x) =>
                      x.id === m.id ? { ...x, retreat_message } : x,
                    ),
                  }))
                }
              />
            </div>
          ))
        )}
      </section>

      <section className="panel player-copy-group">
        <h3 className="studio-subhead">Random encounter linger</h3>
        <p className="studio-field-hint player-copy-group-lead">
          While the linger timer runs, this suffix is appended to the monster’s presence text.
          Placeholders: {"{foe}"} — ellenfél neve; {"{minutes}"} — hátralévő egész percek. Empty uses
          Hungarian/English default.
        </p>
        {pkg.rooms.filter((r) => r.random_encounter).length === 0 ? (
          <p className="studio-field-hint">No random encounters configured on locations.</p>
        ) : (
          pkg.rooms
            .filter((r) => r.random_encounter)
            .map((room) => {
              const re = room.random_encounter!;
              const monster = pkg.monsters.find((m) => m.id === re.monster);
              return (
                <div key={room.id} className="player-copy-entity">
                  <p className="player-copy-entity-title">
                    {room.title} ({room.id}) → {monster?.title ?? re.monster}
                  </p>
                  <CopyField
                    label="Linger suffix"
                    value={re.linger_presence_suffix ?? ""}
                    rows={2}
                    commit="optional"
                    onChange={(linger_presence_suffix) =>
                      updatePackage((p) =>
                        patchRoom(p, room.id, {
                          random_encounter: {
                            ...re,
                            linger_presence_suffix,
                          },
                        }),
                      )
                    }
                  />
                </div>
              );
            })
        )}
      </section>

      <section className="panel player-copy-group">
        <h3 className="studio-subhead">Timer block messages</h3>
        {timerBlockedConditions.length === 0 ? (
          <p className="studio-field-hint">
            Add a <code className="mono-inline">timer_active</code> condition with a blocked message,
            then gate a location with it.
          </p>
        ) : (
          timerBlockedConditions.map((cond) => (
            <div key={cond.id} className="player-copy-entity">
              <p className="player-copy-entity-title">{cond.id}</p>
              <CopyField
                label="Blocked entry message"
                hint="Placeholders: {time} — a feltétel időzítőjének hátralévő ideje (óra:perc)."
                value={(cond.parameters?.blocked_message as string) ?? ""}
                rows={2}
                commit="optional"
                onChange={(blocked_message) =>
                  updatePackage((p) => ({
                    ...p,
                    conditions: p.conditions.map((c) =>
                      c.id === cond.id
                        ? {
                            ...c,
                            parameters: { ...c.parameters, blocked_message },
                          }
                        : c,
                    ),
                  }))
                }
              />
            </div>
          ))
        )}
      </section>

      {showAdventureMeta ? (
        <section className="panel player-copy-group">
          <h3 className="studio-subhead">Adventure flow</h3>
          <CopyField
            label="Short description"
            value={pkg.adventure.description ?? ""}
            rows={2}
            commit="optional"
            onChange={(description) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, description },
              }))
            }
          />
          <CopyField
            label="Install notice"
            value={pkg.adventure.install_notice ?? ""}
            rows={2}
            commit="optional"
            onChange={(install_notice) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, install_notice },
              }))
            }
          />
          <CopyField
            label="Welcome message"
            value={pkg.adventure.welcome_message ?? ""}
            commit="optional"
            onChange={(welcome_message) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, welcome_message },
              }))
            }
          />
          <CopyField
            label="End message"
            value={pkg.adventure.end_message ?? ""}
            commit="optional"
            onChange={(end_message) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, end_message },
              }))
            }
          />
        </section>
      ) : null}

      {showRoomDescriptions ? (
        <section className="panel player-copy-group">
          <h3 className="studio-subhead">Locations</h3>
          {pkg.rooms.map((room) => (
            <div key={room.id} className="player-copy-entity">
              <p className="player-copy-entity-title">
                {room.title} ({room.id})
              </p>
              <CopyField
                label="Description"
                value={room.description}
                rows={3}
                onChange={(description) =>
                  updatePackage((p) => patchRoom(p, room.id, { description }))
                }
              />
              {(room.description_variants ?? []).map((variant, index) => (
                <CopyField
                  key={`${room.id}-v-${index}`}
                  label={`Alternate description (${variant.required_condition})`}
                  value={variant.description}
                  rows={2}
                  onChange={(description) =>
                    updatePackage((p) => {
                      const variants = [...(room.description_variants ?? [])];
                      variants[index] = { ...variants[index]!, description };
                      return patchRoom(p, room.id, { description_variants: variants });
                    })
                  }
                />
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {showObjectDescriptions ? (
        <section className="panel player-copy-group">
          <h3 className="studio-subhead">Objects</h3>
          {pkg.objects.map((obj) => (
            <div key={obj.id} className="player-copy-entity">
              <p className="player-copy-entity-title">
                {obj.title} ({obj.id})
              </p>
              <CopyField
                label="Description"
                value={obj.description}
                rows={2}
                onChange={(description) =>
                  updatePackage((p) => ({
                    ...p,
                    objects: p.objects.map((o) =>
                      o.id === obj.id ? { ...o, description } : o,
                    ),
                  }))
                }
              />
              {(obj.description_variants ?? []).map((variant, index) => (
                <CopyField
                  key={`${obj.id}-v-${index}`}
                  label={`Alternate description (${variant.required_condition})`}
                  value={variant.description}
                  rows={2}
                  onChange={(description) =>
                    updatePackage((p) => ({
                      ...p,
                      objects: p.objects.map((o) => {
                        if (o.id !== obj.id) {
                          return o;
                        }
                        const variants = [...(o.description_variants ?? [])];
                        variants[index] = { ...variants[index]!, description };
                        return { ...o, description_variants: variants };
                      }),
                    }))
                  }
                />
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {showItems ? (
        <section className="panel player-copy-group">
          <h3 className="studio-subhead">Items (inventory)</h3>
          {pkg.items.map((item) => (
            <div key={item.id} className="player-copy-entity">
              <p className="player-copy-entity-title">
                {item.title} ({item.id})
              </p>
              <CopyField
                label="Description"
                value={item.description ?? ""}
                rows={2}
                commit="optional"
                onChange={(description) =>
                  updatePackage((p) => ({
                    ...p,
                    items: p.items.map((i) =>
                      i.id === item.id ? { ...i, description } : i,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </section>
      ) : null}

      {showPuzzles ? (
        <section className="panel player-copy-group">
          <h3 className="studio-subhead">Puzzles</h3>
          {pkg.puzzles.length === 0 ? (
            <p className="studio-field-hint">No puzzles.</p>
          ) : (
            pkg.puzzles.map((puzzle) => (
              <div key={puzzle.id} className="player-copy-entity">
                <p className="player-copy-entity-title">{puzzle.id}</p>
                <CopyField
                  label="Success message"
                  value={puzzle.success_message}
                  rows={2}
                  onChange={(success_message) =>
                    updatePackage((p) => ({
                      ...p,
                      puzzles: p.puzzles.map((pu) =>
                        pu.id === puzzle.id ? { ...pu, success_message } : pu,
                      ),
                    }))
                  }
                />
              </div>
            ))
          )}
        </section>
      ) : null}
    </div>
  );
}