import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const webRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(webRoot, "..", "..");
const adventuresDir = join(root, "adventures");
const publicRoot = join(webRoot, "public", "adventures");
const catalogOut = join(webRoot, "src", "adventureCatalog.generated.json");
const overridesPath = join(webRoot, "adventure-catalog.overrides.json");

function loadOverrides() {
  try {
    const raw = readFileSync(overridesPath, "utf8");
    const parsed = JSON.parse(raw);
    return {
      defaultAdventureId: parsed.defaultAdventureId ?? "black_tower",
      byAdventureId: parsed.byAdventureId ?? {},
    };
  } catch {
    return { defaultAdventureId: "black_tower", byAdventureId: {} };
  }
}

function resolveSourceYaml(srcDir, folderName) {
  const candidates = [
    join(srcDir, "adventure.yaml"),
    join(srcDir, `${folderName}.yaml`),
  ];
  for (const path of candidates) {
    try {
      if (statSync(path).isFile()) {
        return path;
      }
    } catch {
      /* try next */
    }
  }
  let yamlFiles = [];
  for (const entry of readdirSync(srcDir)) {
    const full = join(srcDir, entry);
    try {
      if (!statSync(full).isFile()) {
        continue;
      }
    } catch {
      continue;
    }
    if (entry.endsWith(".yaml") || entry.endsWith(".yml")) {
      yamlFiles.push(entry);
    }
  }
  yamlFiles = yamlFiles.sort();
  if (yamlFiles.length === 1) {
    return join(srcDir, yamlFiles[0]);
  }
  if (yamlFiles.length > 1) {
    console.warn(
      `Skip adventures/${folderName}/: multiple YAML files (${yamlFiles.join(", ")}); use adventure.yaml or ${folderName}.yaml`,
    );
  }
  return null;
}

function defaultInstallCode(adventureId) {
  return `${adventureId.replace(/_/g, "-").toUpperCase()}-INSTALL`;
}

function readAdventureDoc(yamlPath) {
  return YAML.parse(readFileSync(yamlPath, "utf8"));
}

function readAdventureMeta(doc) {
  const adventure = doc?.adventure;
  if (!adventure || typeof adventure.id !== "string" || !adventure.id.trim()) {
    return null;
  }
  return {
    id: adventure.id.trim(),
    title: typeof adventure.title === "string" ? adventure.title.trim() : "",
    language: typeof adventure.language === "string" ? adventure.language.trim() : "",
    roomCount: Array.isArray(doc.rooms) ? doc.rooms.length : 0,
    objectCount: Array.isArray(doc.objects) ? doc.objects.length : 0,
    monsterCount: Array.isArray(doc.monsters) ? doc.monsters.length : 0,
  };
}

/** INVALID_QR_TARGET if adventure-type QR id !== adventure.id (e.g. after renaming id in Studio). */
function alignAdventureQrTargets(doc, folderName) {
  const adventureId = doc?.adventure?.id?.trim();
  if (!adventureId || !Array.isArray(doc.qr_mappings)) {
    return { doc, changed: false };
  }
  let changed = false;
  const qr_mappings = doc.qr_mappings.map((mapping) => {
    const target = mapping?.target;
    if (target?.type !== "adventure" || target.id === adventureId) {
      return mapping;
    }
    console.warn(
      `adventures/${folderName}/: QR "${mapping.id}" adventure target "${target.id}" → "${adventureId}"`,
    );
    changed = true;
    return {
      ...mapping,
      target: { type: "adventure", id: adventureId },
    };
  });
  return {
    doc: changed ? { ...doc, qr_mappings } : doc,
    changed,
  };
}

mkdirSync(publicRoot, { recursive: true });

const overrides = loadOverrides();
const catalogEntries = {};
const seenIds = new Map();

for (const name of readdirSync(adventuresDir).sort()) {
  const srcDir = join(adventuresDir, name);
  if (!statSync(srcDir).isDirectory()) {
    continue;
  }
  const yamlPath = resolveSourceYaml(srcDir, name);
  if (!yamlPath) {
    console.warn(`Skip adventures/${name}/: no package YAML found`);
    continue;
  }

  const doc = readAdventureDoc(yamlPath);
  const { doc: alignedDoc, changed: qrTargetsFixed } = alignAdventureQrTargets(doc, name);
  const meta = readAdventureMeta(alignedDoc);
  if (!meta) {
    console.warn(`Skip adventures/${name}/: missing adventure.id in YAML`);
    continue;
  }

  if (seenIds.has(meta.id)) {
    console.warn(
      `Skip adventures/${name}/: duplicate adventure.id "${meta.id}" (already from ${seenIds.get(meta.id)})`,
    );
    continue;
  }
  seenIds.set(meta.id, name);

  const patch = overrides.byAdventureId[meta.id] ?? {};
  catalogEntries[meta.id] = {
    folder: name,
    label: patch.label ?? (meta.title || meta.id),
    installCode: patch.installCode ?? defaultInstallCode(meta.id),
    title: meta.title || meta.id,
    language: meta.language || undefined,
    roomCount: meta.roomCount,
    objectCount: meta.objectCount,
    monsterCount: meta.monsterCount,
  };

  const destDir = join(publicRoot, name);
  mkdirSync(destDir, { recursive: true });
  const destYaml = join(destDir, "adventure.yaml");
  if (qrTargetsFixed) {
    writeFileSync(destYaml, YAML.stringify(alignedDoc), "utf8");
  } else {
    cpSync(yamlPath, destYaml);
  }
  const imagesSrc = join(srcDir, "images");
  try {
    if (statSync(imagesSrc).isDirectory()) {
      cpSync(imagesSrc, join(destDir, "images"), { recursive: true });
    }
  } catch {
    /* no images folder */
  }
  const plansSrc = join(srcDir, "plans");
  try {
    if (statSync(plansSrc).isDirectory()) {
      cpSync(plansSrc, join(destDir, "plans"), { recursive: true });
    }
  } catch {
    /* no plans folder */
  }
  console.log(`Synced adventures/${name}/ → public/adventures/${name}/ (${meta.id})`);
}

const defaultAdventureId =
  catalogEntries[overrides.defaultAdventureId] != null
    ? overrides.defaultAdventureId
    : Object.keys(catalogEntries)[0] ?? "black_tower";

writeFileSync(
  catalogOut,
  `${JSON.stringify({ defaultAdventureId, entries: catalogEntries }, null, 2)}\n`,
  "utf8",
);
console.log(
  `Wrote adventure catalog (${Object.keys(catalogEntries).length} adventures) → src/adventureCatalog.generated.json`,
);