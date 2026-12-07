import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";

interface QrScannerProps {
  onScan: (payload: string) => void;
  onClose: () => void;
}

export function QrScanner({ onScan, onClose }: QrScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const elementId = "qr-reader";
    const scanner = new Html5Qrcode(elementId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (cancelled) {
            return;
          }
          scanner
            .stop()
            .then(() => {
              scanner.clear();
              onScan(decoded);
            })
            .catch(() => onScan(decoded));
        },
        () => {},
      )
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        const msg =
          err instanceof Error
            ? err.message
            : "Camera access failed. Use Simulate scan on desktop, or open via HTTPS on a phone.";
        setError(msg);
      });

    return () => {
      cancelled = true;
      scanner
        .stop()
        .then(() => scanner.clear())
        .catch(() => {});
    };
  }, [onScan]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal scanner-modal">
        <header className="modal-header">
          <h2>Scan QR code</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            Close
          </button>
        </header>
        {error ? <p className="error-text">{error}</p> : null}
        <div id="qr-reader" className="qr-reader" />
        <p className="hint">
          POC codes are plain text, e.g. <code>POC-ENTRANCE</code>. Generate a QR for that
          string with any free QR tool.
        </p>
      </div>
    </div>
  );
}