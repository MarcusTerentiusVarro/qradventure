import type { DesignLayoutLink } from "@qr-adventure/engine";
import { Field } from "./Field";
import { StudioTextarea } from "./StudioTextarea";

type Props = {
  link: DesignLayoutLink;
  onChange: (patch: Pick<DesignLayoutLink, "label" | "note">) => void;
  onDelete: () => void;
  onClose: () => void;
};

function roomLabel(nodeId: string): string {
  return nodeId.startsWith("room:") ? nodeId.slice("room:".length) : nodeId;
}

export function PassageLinkEditor({ link, onChange, onDelete, onClose }: Props) {
  return (
    <div className="map-passage-panel panel">
      <div className="editor-head">
        <h3>Passage link</h3>
        <button type="button" className="btn ghost small" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="muted-inline mono">
        {roomLabel(link.from)} → {roomLabel(link.to)}
      </p>
      <Field label="Label (shown on map)">
        <input
          className="studio-input"
          value={link.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="e.g. North door"
        />
      </Field>
      <Field label="Author note (tooltip / YAML)">
        <StudioTextarea
          rows={3}
          commit="optional"
          value={link.note ?? ""}
          onValueChange={(note) => onChange({ note })}
          placeholder="Design note — not shown to players"
        />
      </Field>
      <button
        type="button"
        className="btn ghost small danger-text"
        onClick={() => {
          if (window.confirm("Delete this passage link from design.layout.links?")) {
            onDelete();
          }
        }}
      >
        Delete passage
      </button>
    </div>
  );
}