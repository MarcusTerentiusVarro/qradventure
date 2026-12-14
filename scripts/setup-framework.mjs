#!/usr/bin/env node
/**
 * One-step setup for the QR Adventure framework (manual use).
 * Installs npm deps, builds the engine, syncs adventures, runs tests, builds apps.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const argv = process.argv.slice(2);
const args = new Set(argv);
const devOnly = args.has("--dev-only");
const skipTests = args.has("--skip-tests");
const skipBuild = args.has("--skip-build");
/** Use when corporate TLS blocks registry.npmjs.org (UNABLE_TO_GET_ISSUER_CERT_LOCALLY). */
const insecureNpm =
  args.has("--insecure-npm") || process.env.QR_INSTALL_INSECURE_NPM === "1";

function log(msg) {
  console.log(`\n=== ${msg} ===\n`);
}

function fail(msg, code = 1) {
  console.error(`\nERROR: ${msg}\n`);
  process.exit(code);
}

function checkNode() {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 18) {
    fail(`Node.js 18+ required (current: ${process.versions.node}). Install from https://nodejs.org/`);
  }
  log(`Node ${process.versions.node}, npm ${getNpmVersion()}`);
}

function getNpmVersion() {
  const r = spawnSync("npm", ["--version"], { encoding: "utf8", shell: true });
  if (r.status !== 0) {
    fail("npm is not available. Install Node.js (includes npm) from https://nodejs.org/");
  }
  return (r.stdout || "").trim();
}

function run(stepLabel, command, commandArgs, options = {}) {
  log(stepLabel);
  const result = spawnSync(command, commandArgs, {
    cwd: root,
    stdio: "inherit",
    shell: true,
    ...options,
  });
  if (result.status !== 0) {
    fail(`Step failed: ${stepLabel}`, result.status ?? 1);
  }
}

function main() {
  console.log(`
QR Adventure — framework setup
Repository: ${root}
`);

  checkNode();

  const installArgs = ["install", "--no-fund", "--no-audit"];
  if (insecureNpm) {
    installArgs.push("--strict-ssl=false");
    log("npm install will use --strict-ssl=false (corporate CA workaround)");
  }
  run("Installing dependencies (all workspaces)", "npm", installArgs);

  run("Building adventure engine", "npm", ["run", "build", "-w", "@qr-adventure/engine"]);

  run("Syncing adventure packages to the player app", "npm", ["run", "sync-adventures", "-w", "@qr-adventure/web"]);

  if (!skipTests) {
    run("Running engine tests", "npm", ["run", "test", "-w", "@qr-adventure/engine"]);
    run("Running Studio tests", "npm", ["run", "test", "-w", "@qr-adventure/studio"]);
  } else {
    log("Skipping tests (--skip-tests)");
  }

  if (!skipBuild && !devOnly) {
    run("Production build (player PWA + Studio)", "npm", ["run", "build", "-w", "@qr-adventure/web"]);
    run("Production build (Studio)", "npm", ["run", "build", "-w", "@qr-adventure/studio"]);
  } else {
    log(devOnly ? "Dev-only mode: skipping production builds (--dev-only)" : "Skipping builds (--skip-build)");
  }

  console.log(`
Setup complete.

Included:
  • packages/engine     — adventure runtime (YAML, combat, timers, puzzles)
  • adventures/         — Black Tower demo (HU) + Locked Gate POC + images
  • apps/web            — player PWA, Hungarian UI (port 5173 in dev)
  • apps/studio         — Adventure Studio author UI (port 5174 in dev)

Studio edits the full adventure package:
  Adventure, Locations, Objects, Items, Monsters, Timers, Events, Conditions,
  Puzzles, QR codes (ZIP export), World map, Validation.

Start locally:
  npm run dev              Player — http://localhost:5173
  npm run dev:studio       Studio — http://localhost:5174

Production preview (after full setup):
  npm run preview -w @qr-adventure/web        usually http://localhost:4173
  npm run preview -w @qr-adventure/studio     usually http://localhost:4174

Run setup again anytime:
  npm run setup
  Options: --dev-only  --skip-tests  --skip-build  --insecure-npm
`);
}

main();