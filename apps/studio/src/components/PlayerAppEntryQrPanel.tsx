import { useEffect, useState } from "react";
import QRCode from "../vendor/qrcode-bundle.mjs";
import { Field } from "./Field";
import { downloadLabeledQrPng } from "../qrExport";
import {
  normalizePlayerAppEntryUrl,
  readPlayerAppEntryUrl,
  writePlayerAppEntryUrl,
} from "../playerAppEntryUrl";

const QR_TAG = "Player app";

export function PlayerAppEntryQrPanel() {
  const [urlInput, setUrlInput] = useState(() => readPlayerAppEntryUrl());
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalized = normalizePlayerAppEntryUrl(urlInput);

  useEffect(() => {
    if (!normalized) {
      setPreviewUrl(null);
      return;
    }
    writePlayerAppEntryUrl(urlInput);
    let cancelled = false;
    void QRCode.toDataURL(normalized, {
      width: 200,
      margin: 1,
      errorCorrectionLevel: "M",
    }).then((data: string) => {
      if (!cancelled) {
        setPreviewUrl(data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [normalized, urlInput]);

  const onDownload = async () => {
    if (!normalized) {
      setError("Enter a valid player app URL (https://…).");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await downloadLabeledQrPng(normalized, QR_TAG, "player-app-entry");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate QR image.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel player-app-entry-qr">
      <h3>Player app entry QR</h3>
      <p className="studio-lead">
        Poster QR that opens the player app in the browser. Adventures are installed from the in-app
        catalog — not from this code.
      </p>
      <Field
        label="Player app URL"
        hint="Production URL or http://localhost:5173/ for local testing"
      >
        <input
          className="studio-input mono"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://your-player.example/"
        />
      </Field>
      {error ? <p className="error-text">{error}</p> : null}
      <div className="player-app-entry-qr-actions">
        <button
          type="button"
          className="btn small primary"
          disabled={busy || !normalized}
          onClick={() => void onDownload()}
        >
          {busy ? "Generating…" : "Download entry QR PNG"}
        </button>
      </div>
      {previewUrl && normalized ? (
        <img
          className="player-app-entry-qr-preview"
          src={previewUrl}
          width={200}
          height={200}
          alt=""
          aria-hidden
        />
      ) : null}
      {normalized ? (
        <p className="studio-lead mono player-app-entry-qr-url">{normalized}</p>
      ) : null}
    </div>
  );
}