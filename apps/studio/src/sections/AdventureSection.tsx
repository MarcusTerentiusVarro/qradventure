import { DEFAULT_CARD_THEME_PACK, KNOWN_CARD_THEME_PACKS } from "@qr-adventure/engine";
import { Field } from "../components/Field";
import { StudioTextarea } from "../components/StudioTextarea";
import { syncAdventureQrTargets } from "../qrAdventureIdSync";
import { useProject } from "../projectContext";
import { useStudioUi } from "../studioLocale";

export function AdventureSection() {
  const ui = useStudioUi();
  const { pkg, updatePackage, validation } = useProject();
  const a = pkg.adventure;

  return (
    <div className="studio-workspace-inner">
      <h2>{ui.sections.adventure.title}</h2>
      <p className="studio-lead">{ui.sections.adventure.lead}</p>

      <div className="studio-form panel">
        <Field label="Title">
          <input
            className="studio-input"
            value={a.title}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, title: e.target.value },
              }))
            }
          />
        </Field>
        <Field
          label="Internal id"
          hint="Stable catalog key. Renaming updates any legacy adventure-type QR targets automatically."
        >
          <input
            className="studio-input mono"
            value={a.id}
            onChange={(e) => {
              const id = e.target.value;
              updatePackage((p) =>
                syncAdventureQrTargets(
                  { ...p, adventure: { ...p.adventure, id } },
                  id,
                ),
              );
            }}
          />
        </Field>
        <Field label="Version">
          <input
            className="studio-input"
            value={a.version}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, version: e.target.value },
              }))
            }
          />
        </Field>
        <Field label="Author">
          <input
            className="studio-input"
            value={a.author ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, author: e.target.value },
              }))
            }
          />
        </Field>
        <Field label="Language" hint="Optional BCP 47 tag (e.g. en, hu).">
          <input
            className="studio-input"
            value={a.language ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, language: e.target.value || undefined },
              }))
            }
          />
        </Field>
        <Field
          label={ui.sections.adventure.theme}
          hint={ui.sections.adventure.themeHint}
        >
          <select
            className="studio-input"
            value={a.themes ?? DEFAULT_CARD_THEME_PACK}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: {
                  ...p.adventure,
                  themes: e.target.value || DEFAULT_CARD_THEME_PACK,
                },
              }))
            }
          >
            {KNOWN_CARD_THEME_PACKS.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Install notice" hint="Shown on the install screen before play.">
          <StudioTextarea
            rows={2}
            commit="optional"
            value={a.install_notice ?? ""}
            onValueChange={(install_notice) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, install_notice },
              }))
            }
          />
        </Field>
        <Field label="Completion flag" hint="When true, end message can show in the player.">
          <input
            className="studio-input mono"
            value={a.completion_flag ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, completion_flag: e.target.value || undefined },
              }))
            }
          />
        </Field>
        <Field
          label="Death recovery event"
          hint="Runs after combat defeat (default: player_death). Must not move the player."
        >
          <select
            className="studio-input"
            value={a.death_recovery_event ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: {
                  ...p.adventure,
                  death_recovery_event: e.target.value || undefined,
                },
              }))
            }
          >
            <option value="">player_death (default)</option>
            {pkg.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.id}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Entry location" hint="First room after install.">
          <select
            className="studio-input"
            value={a.entry_room ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, entry_room: e.target.value || undefined },
              }))
            }
          >
            <option value="">—</option>
            {pkg.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Short description">
          <StudioTextarea
            rows={2}
            commit="optional"
            value={a.description ?? ""}
            onValueChange={(description) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, description },
              }))
            }
          />
        </Field>
        <Field
          label="Hospital recovery event"
          hint="Runs when the player scans the hospital location while defeated. Default: hospital_recovery."
        >
          <select
            className="studio-input"
            value={a.hospital_recovery_event ?? ""}
            onChange={(e) =>
              updatePackage((p) => ({
                ...p,
                adventure: {
                  ...p.adventure,
                  hospital_recovery_event: e.target.value || undefined,
                },
              }))
            }
          >
            <option value="">hospital_recovery (default)</option>
            {pkg.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.id}
              </option>
            ))}
          </select>
        </Field>
        {a.hospital_room ? (
          <p className="studio-field-hint">
            Hospital location:{" "}
            <strong>
              {pkg.rooms.find((r) => r.id === a.hospital_room)?.title ?? a.hospital_room}
            </strong>{" "}
            (set under Locations)
          </p>
        ) : (
          <p className="studio-field-hint">
            No hospital location yet — check “Hospital / recovery” on a location.
          </p>
        )}
        <Field label="Welcome message">
          <StudioTextarea
            rows={3}
            commit="optional"
            value={a.welcome_message ?? ""}
            onValueChange={(welcome_message) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, welcome_message },
              }))
            }
          />
        </Field>
        <Field label="End message">
          <StudioTextarea
            rows={3}
            commit="optional"
            value={a.end_message ?? ""}
            onValueChange={(end_message) =>
              updatePackage((p) => ({
                ...p,
                adventure: { ...p.adventure, end_message },
              }))
            }
          />
        </Field>
      </div>

      <section className="studio-stats panel">
        <h3>Content</h3>
        <dl className="stats-dl">
          <Stat label="Locations" value={pkg.rooms.length} />
          <Stat label="Objects" value={pkg.objects.length} />
          <Stat label="Items" value={pkg.items.length} />
          <Stat label="Monsters" value={pkg.monsters.length} />
          <Stat label="Timers" value={pkg.timers.length} />
          <Stat label="Events" value={pkg.events.length} />
          <Stat label="Conditions" value={pkg.conditions.length} />
          <Stat label="Puzzles" value={pkg.puzzles.length} />
          <Stat label="QR codes" value={pkg.qr_mappings.filter((m) => m.code).length} />
        </dl>
        <p className={`validation-pill ${validation.valid ? "ok" : "bad"}`}>
          {validation.valid
            ? (() => {
                const notes = validation.issues.filter((i) => i.severity === "warning").length;
                return notes > 0 ? ui.validation.validPillNotes(notes) : ui.validation.validPillOk;
              })()
            : ui.shell.errors(
                validation.issues.filter((i) => (i.severity ?? "error") === "error").length,
              )}
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}