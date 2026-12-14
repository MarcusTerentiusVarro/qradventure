import type { MonsterPlacementMode } from "../mapEntityMutations";

type Props = {
  roomTitle: string;
  onConfirm: (mode: MonsterPlacementMode) => void;
  onCancel: () => void;
};

const MODE_COPY: Record<MonsterPlacementMode, { title: string; body: string }> = {
  blocking: {
    title: "Blocking encounter",
    body: "Guards the location until defeated (blocking_encounter).",
  },
  random: {
    title: "Random encounter",
    body: "May appear on QR scan (stub timer, flags, 30% chance).",
  },
  definition: {
    title: "Definition only",
    body: "Add monster to the catalog; link it later on the Locations form.",
  },
};

export function MapMonsterPlacementDialog({ roomTitle, onConfirm, onCancel }: Props) {
  return (
    <div className="map-modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="map-modal panel"
        role="dialog"
        aria-labelledby="map-monster-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="map-monster-dialog-title">Add monster</h3>
        <p className="studio-lead">
          Location: <strong>{roomTitle}</strong>. Choose how this monster links to gameplay.
        </p>
        {(Object.keys(MODE_COPY) as MonsterPlacementMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            className="map-mode-choice"
            onClick={() => onConfirm(mode)}
          >
            <strong>{MODE_COPY[mode].title}</strong>
            <span>{MODE_COPY[mode].body}</span>
          </button>
        ))}
        <div className="map-modal-actions">
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}