import { useState } from "react";
import type { QrMapping, QrMappingTarget } from "@qr-adventure/engine";
import { Field } from "../components/Field";
import { PlayerAppEntryQrPanel } from "../components/PlayerAppEntryQrPanel";
import { collectGameplayQrTagsFromPackage, downloadQrZip } from "../qrExport";
import { useProject } from "../projectContext";
import { QR_TARGET_TYPES } from "../studioSchema";

function parseTarget(target: QrMapping["target"]): QrMappingTarget {
  if (typeof target === "string") {
    return { type: "room", id: target };
  }
  return target;
}

export function QrSection() {
  const { pkg, updatePackage } = useProject();
  const [qrBusy, setQrBusy] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  const updateMapping = (index: number, patch: Partial<QrMapping>) => {
    updatePackage((p) => ({
      ...p,
      qr_mappings: p.qr_mappings.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  };

  const updateTarget = (index: number, patch: Partial<QrMappingTarget>) => {
    const mapping = pkg.qr_mappings[index];
    if (!mapping) {
      return;
    }
    const current = parseTarget(mapping.target);
    updateMapping(index, { target: { ...current, ...patch } });
  };

  const addMapping = () => {
    const firstRoom = pkg.rooms[0];
    if (!firstRoom) {
      return;
    }
    updatePackage((p) => ({
      ...p,
      qr_mappings: [
        ...p.qr_mappings,
        {
          id: `qr_${p.qr_mappings.length + 1}`,
          code: `CODE-${p.qr_mappings.length + 1}`,
          target: { type: "room", id: firstRoom.id },
        },
      ],
    }));
  };

  const removeMapping = (index: number) => {
    updatePackage((p) => ({
      ...p,
      qr_mappings: p.qr_mappings.filter((_, i) => i !== index),
    }));
  };

  const targetOptions = (type: QrMappingTarget["type"]) => {
    switch (type) {
      case "adventure":
        return [{ id: pkg.adventure.id, label: pkg.adventure.title }];
      case "room":
        return pkg.rooms.map((r) => ({ id: r.id, label: r.title }));
      case "object":
        return pkg.objects.map((o) => ({ id: o.id, label: o.title }));
      case "monster":
        return pkg.monsters.map((m) => ({ id: m.id, label: m.title }));
    }
  };

  const qrTags = collectGameplayQrTagsFromPackage(pkg.qr_mappings);

  const handleQrZip = async () => {
    setQrError(null);
    setQrBusy(true);
    try {
      await downloadQrZip(qrTags, pkg.adventure.id || "adventure");
    } catch (err) {
      setQrError(err instanceof Error ? err.message : "Could not build QR pack.");
    } finally {
      setQrBusy(false);
    }
  };

  return (
    <div className="studio-workspace-inner">
      <div className="list-panel-head">
        <h2>QR codes</h2>
        <div className="toolbar-actions">
          <button
            type="button"
            className="btn primary small"
            disabled={qrBusy || qrTags.length === 0}
            onClick={() => void handleQrZip()}
          >
            {qrBusy ? "Generating…" : "Download QR ZIP"}
          </button>
          <button type="button" className="btn small" onClick={addMapping}>
            Add mapping
          </button>
        </div>
      </div>
      <PlayerAppEntryQrPanel />
      <p className="studio-lead">
        Adventure QR tags below are scanned during play (location, object, or monster) only.
      </p>
      {qrError ? <p className="error-text">{qrError}</p> : null}
      {qrTags.length === 0 ? (
        <p className="muted-inline">Add at least one mapping with a tag to generate images.</p>
      ) : null}
      <ul className="qr-table">
        {pkg.qr_mappings.map((m, index) => {
          const t = parseTarget(m.target);
          const options = targetOptions(t.type);
          return (
            <li key={m.id} className="panel qr-row">
              <div className="editor-head">
                <Field label="Mapping id">
                  <input
                    className="studio-input mono"
                    value={m.id}
                    onChange={(e) => updateMapping(index, { id: e.target.value })}
                  />
                </Field>
                <button
                  type="button"
                  className="btn ghost small danger-text"
                  onClick={() => removeMapping(index)}
                >
                  Remove
                </button>
              </div>
              <Field label="QR payload (scanned text)">
                <input
                  className="studio-input mono"
                  value={m.code ?? ""}
                  onChange={(e) => updateMapping(index, { code: e.target.value })}
                />
              </Field>
              <Field label="Target type">
                <select
                  className="studio-input"
                  value={t.type}
                  onChange={(e) => {
                    const type = e.target.value as QrMappingTarget["type"];
                    const opts = targetOptions(type);
                    updateMapping(index, {
                      target: { type, id: opts[0]?.id ?? "" },
                    });
                  }}
                >
                  {QR_TARGET_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Target">
                <select
                  className="studio-input"
                  value={t.id}
                  onChange={(e) => updateTarget(index, { id: e.target.value })}
                >
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label} ({o.id})
                    </option>
                  ))}
                </select>
              </Field>
            </li>
          );
        })}
      </ul>
    </div>
  );
}