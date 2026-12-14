import type { QrMapping, QrMappingTarget } from "@qr-adventure/engine";
import QRCode from "./vendor/qrcode-bundle.mjs";
import { createZipArchive } from "./zipStore.js";

function parseTarget(target: QrMapping["target"]): QrMappingTarget {
  if (typeof target === "string") {
    return { type: "room", id: target };
  }
  return target;
}

export interface QrTagEntry {
  /** Plain-text QR payload (scan value). */
  payload: string;
  /** Label printed under the code; also used as the file name. */
  tag: string;
}

/** Safe file base name from a QR tag (Windows-friendly). */
export function qrTagFileName(tag: string): string {
  const trimmed = tag.trim();
  const safe = trimmed.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_");
  return safe || "qr";
}

async function renderLabeledQrPng(payload: string, tag: string): Promise<Uint8Array> {
  const qrSize = 280;
  const pad = 20;
  const labelLineHeight = 26;
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d")!;
  measureCtx.font = "bold 18px Palatino, Georgia, serif";
  const maxTextWidth = qrSize + pad;
  const lines = wrapLabelLines(measureCtx, tag, maxTextWidth);
  const labelHeight = Math.max(labelLineHeight, lines.length * labelLineHeight + 12);

  const canvas = document.createElement("canvas");
  canvas.width = qrSize + pad * 2;
  canvas.height = qrSize + pad * 2 + labelHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, payload, {
    width: qrSize,
    margin: 1,
    errorCorrectionLevel: "M",
  });
  ctx.drawImage(qrCanvas, pad, pad);

  ctx.fillStyle = "#1a0f08";
  ctx.font = "bold 18px Palatino, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  let y = pad + qrSize + 10;
  for (const line of lines) {
    ctx.fillText(line, canvas.width / 2, y);
    y += labelLineHeight;
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png");
  });
  return new Uint8Array(await blob.arrayBuffer());
}

function wrapLabelLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  if (words.length === 1 || text.length <= 24) {
    return [text];
  }
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines.length > 0 ? lines : [text];
}

/** In-play QR codes only (rooms, objects, monsters) — not legacy adventure install tags. */
export function collectGameplayQrTagsFromPackage(mappings: QrMapping[]): QrTagEntry[] {
  const gameplay = mappings.filter((m) => parseTarget(m.target).type !== "adventure");
  return collectQrTagsFromPackage(gameplay);
}

export function collectQrTagsFromPackage(
  codes: { code?: string }[],
): QrTagEntry[] {
  const seen = new Set<string>();
  const entries: QrTagEntry[] = [];
  for (const mapping of codes) {
    const tag = mapping.code?.trim();
    if (!tag || seen.has(tag)) {
      continue;
    }
    seen.add(tag);
    entries.push({ payload: tag, tag });
  }
  return entries;
}

export async function buildQrZip(entries: QrTagEntry[]): Promise<Blob> {
  const usedNames = new Map<string, number>();
  const files: { name: string; data: Uint8Array }[] = [];

  for (const { payload, tag } of entries) {
    const png = await renderLabeledQrPng(payload, tag);
    let base = qrTagFileName(tag);
    const count = usedNames.get(base) ?? 0;
    usedNames.set(base, count + 1);
    if (count > 0) {
      base = `${base}_${count + 1}`;
    }
    files.push({ name: `${base}.png`, data: png });
  }

  const zipBytes = createZipArchive(files);
  return new Blob([zipBytes], { type: "application/zip" });
}

export async function downloadLabeledQrPng(
  payload: string,
  tag: string,
  fileBaseName: string,
): Promise<void> {
  const png = await renderLabeledQrPng(payload, tag);
  const blob = new Blob([png], { type: "image/png" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${qrTagFileName(fileBaseName)}.png`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function downloadQrZip(
  entries: QrTagEntry[],
  zipBaseName: string,
): Promise<void> {
  if (entries.length === 0) {
    throw new Error("No QR codes with a tag defined.");
  }
  const blob = await buildQrZip(entries);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${qrTagFileName(zipBaseName)}-qr-codes.zip`;
  link.click();
  URL.revokeObjectURL(url);
}