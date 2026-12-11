import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

const uiSource = fs.readFileSync(path.join(root, "uiStrings.ts"), "utf8");
const guideSource = fs.readFileSync(path.join(root, "playerGuide.ts"), "utf8");

function extractConst(source, name) {
  const start = source.indexOf(`const ${name}`);
  if (start < 0) throw new Error(`Missing ${name}`);
  let i = source.indexOf("{", start);
  let depth = 0;
  const begin = i;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        i++;
        break;
      }
    }
  }
  let end = i;
  if (source.slice(end, end + 11) === " as const;") end += 11;
  else if (source[end] === ";") end++;
  return source.slice(begin, end).replace(/\s+as const$/, "");
}

function stripLanguageOptionLabels(objLiteral) {
  return objLiteral.replace(
    /\n\s*languageHu:\s*[^,]+,\n\s*languageEn:\s*[^,]+,\n/,
    "\n",
  );
}

const uiHu = stripLanguageOptionLabels(extractConst(uiSource, "uiHu"));
const uiEn = stripLanguageOptionLabels(extractConst(uiSource, "uiEn"));
const guideHu = extractConst(guideSource, "guideHu");
const guideEn = extractConst(guideSource, "guideEn");

const huFile = `/** Hungarian player UI strings (shell + help). */

import type { LocalePack } from "./types.js";

const ui = ${uiHu};

const guide = ${guideHu};

export type HuUiStrings = typeof ui;

export const huPack = {
  id: "hu",
  label: "Magyar",
  ui,
  guide,
} satisfies LocalePack;
`;

const enFile = `/** English player UI strings (shell + help). */

import type { LocalePack, UiStrings } from "./types.js";

const ui: UiStrings = ${uiEn};

const guide = ${guideEn};

export const enPack = {
  id: "en",
  label: "English",
  ui,
  guide,
} satisfies LocalePack;
`;

const localesDir = path.join(root, "locales");
fs.mkdirSync(localesDir, { recursive: true });
fs.writeFileSync(path.join(localesDir, "hu.ts"), huFile);
fs.writeFileSync(path.join(localesDir, "en.ts"), enFile);
console.log("Wrote locales/hu.ts and locales/en.ts");