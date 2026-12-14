import { Html5Qrcode } from "html5-qrcode";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useUi } from "./clientUiSettings";

export type QrScanOutcome = {
  accept: boolean;
  message?: string;
};

/** Matches `.qr-viewfinder-frame` and html5-qrcode `qrbox` scan region. */
export function computeQrFrameSize(viewWidth: number, viewHeight: number): number {
  const edge = Math.min(viewWidth, viewHeight) * 0.72;
  return Math.floor(Math.min(edge, 280));
}

interface QrScannerProps {
  /** Fejlesztői mód or camera unavailable — show typed code entry. */
  allowManualEntry?: boolean;
  onScan: (payload: string) => QrScanOutcome | Promise<QrScanOutcome>;
  onClose: () => void;
}

export function QrScanner({ allowManualEntry = false, onScan, onClose }: QrScannerProps) {
  const ui = useUi();
  const reactId = useId();
  const readerId = `qr-reader-${reactId.replace(/:/g, "")}`;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const activeRef = useRef(true);
  const busyRef = useRef(false);
  const scanPausedRef = useRef(false);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);
  const [cameraLive, setCameraLive] = useState(false);
  const [rejectMessage, setRejectMessage] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualCode, setManualCode] = useState("");

  const stopScanner = useCallback(async () => {
    const current = scannerRef.current;
    scannerRef.current = null;
    if (!current) {
      return;
    }
    try {
      await current.stop();
    } catch {
      /* already stopped */
    }
    try {
      current.clear();
    } catch {
      /* ignore */
    }
    setCameraLive(false);
  }, []);

  const submitPayloadRef = useRef<(payload: string) => Promise<void>>(async () => {});

  const submitPayload = useCallback(
    async (payload: string) => {
      if (busyRef.current || scanPausedRef.current) {
        return;
      }
      busyRef.current = true;
      setRejectMessage(null);
      try {
        const result = await onScanRef.current(payload);
        if (!activeRef.current) {
          return;
        }
        if (result.accept) {
          await stopScanner();
          return;
        }
        scanPausedRef.current = true;
        setRejectMessage(result.message?.trim() || ui.scanner.rejectedGeneric);
      } finally {
        busyRef.current = false;
      }
    },
    [stopScanner, ui.scanner.rejectedGeneric],
  );
  submitPayloadRef.current = submitPayload;

  const dismissReject = useCallback(() => {
    setRejectMessage(null);
    scanPausedRef.current = false;
  }, []);

  const onManualSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const code = manualCode.trim();
      if (!code) {
        return;
      }
      void submitPayload(code);
    },
    [manualCode, submitPayload],
  );

  useEffect(() => {
    activeRef.current = true;
    scanPausedRef.current = false;
    if (!window.isSecureContext) {
      setError(ui.scanner.insecureContext);
      setStarting(false);
      return;
    }

    const scanner = new Html5Qrcode(readerId);
    scannerRef.current = scanner;

    void scanner
      .start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: (viewWidth, viewHeight) => {
            const size = computeQrFrameSize(viewWidth, viewHeight);
            return { width: size, height: size };
          },
        },
        (decoded) => {
          if (!activeRef.current || busyRef.current || scanPausedRef.current) {
            return;
          }
          void submitPayloadRef.current(decoded);
        },
        () => {},
      )
      .then(() => {
        if (!activeRef.current) {
          void scanner.stop().catch(() => {});
          return;
        }
        setStarting(false);
        setCameraLive(true);
      })
      .catch((err: unknown) => {
        if (!activeRef.current) {
          return;
        }
        setStarting(false);
        setCameraLive(false);
        if (err instanceof Error && err.message) {
          setError(err.message);
        } else {
          setError(ui.scanner.cameraFailed);
        }
      });

    return () => {
      activeRef.current = false;
      void stopScanner();
    };
  }, [readerId, stopScanner, ui.scanner.cameraFailed, ui.scanner.insecureContext]);

  useEffect(() => {
    if (!cameraLive) {
      return;
    }
    const stage = stageRef.current;
    const reader = document.getElementById(readerId);
    if (!stage || !reader) {
      return;
    }
    const syncFrameSize = () => {
      const video = reader.querySelector("video");
      if (!video) {
        return;
      }
      const w = video.clientWidth;
      const h = video.clientHeight;
      if (w > 0 && h > 0) {
        stage.style.setProperty("--qr-frame-size", `${computeQrFrameSize(w, h)}px`);
      }
    };
    syncFrameSize();
    const ro = new ResizeObserver(syncFrameSize);
    ro.observe(reader);
    const video = reader.querySelector("video");
    if (video) {
      ro.observe(video);
    }
    return () => ro.disconnect();
  }, [cameraLive, readerId]);

  const showManual = allowManualEntry || Boolean(error);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={ui.scanner.title}>
      <div className="modal scanner-modal">
        <header className="modal-header">
          <h2>{ui.scanner.title}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            {ui.scanner.back}
          </button>
        </header>

        {starting && !error ? <p className="hint">{ui.scanner.starting}</p> : null}
        {error ? <p className="error-text scanner-error">{error}</p> : null}

        <div ref={stageRef} className="qr-scanner-stage">
          <div id={readerId} className="qr-reader" aria-hidden={Boolean(error)} />
          {cameraLive && !error ? (
            <div className="qr-viewfinder" aria-hidden>
              <div className="qr-viewfinder-frame" />
              <p className="qr-viewfinder-hint">{ui.scanner.viewfinderHint}</p>
            </div>
          ) : null}
        </div>

        {!error ? <p className="hint">{ui.scanner.hint}</p> : null}

        {rejectMessage ? (
          <div className="scanner-reject panel" role="status" aria-live="polite">
            <p className="error-text">{rejectMessage}</p>
            <div className="scanner-reject-actions">
              <button type="button" className="btn primary" onClick={dismissReject}>
                {ui.scanner.scanAgain}
              </button>
              <button type="button" className="btn ghost" onClick={onClose}>
                {ui.scanner.back}
              </button>
            </div>
          </div>
        ) : null}

        {showManual ? (
          <div className="scanner-manual">
            {manualOpen ? (
              <form className="scanner-manual-form" onSubmit={onManualSubmit}>
                <label className="scanner-manual-label" htmlFor="qr-manual-code">
                  {ui.scanner.manualLabel}
                </label>
                <input
                  id="qr-manual-code"
                  className="scanner-manual-input"
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="characters"
                  enterKeyHint="done"
                  placeholder={ui.scanner.manualPlaceholder}
                />
                <div className="scanner-manual-actions">
                  <button type="submit" className="btn primary">
                    {ui.scanner.manualSubmit}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setManualOpen(false)}
                  >
                    {ui.scanner.back}
                  </button>
                </div>
              </form>
            ) : (
              <button type="button" className="btn" onClick={() => setManualOpen(true)}>
                {ui.scanner.manualEntry}
              </button>
            )}
          </div>
        ) : null}

        <footer className="scanner-footer">
          <button type="button" className="btn ghost scanner-footer-back" onClick={onClose}>
            {ui.scanner.back}
          </button>
        </footer>
      </div>
    </div>
  );
}