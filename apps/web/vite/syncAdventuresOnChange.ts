import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const pluginDir = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(pluginDir, "..");
const repoRoot = path.resolve(webDir, "..", "..");
const repoAdventuresDir = path.join(repoRoot, "adventures");
const syncScript = path.join(webDir, "scripts", "sync-adventure-packages.mjs");

function runSyncAdventures(): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [syncScript], {
      cwd: webDir,
      stdio: "inherit",
      shell: false,
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`sync-adventures exited with code ${code ?? "unknown"}`));
      }
    });
  });
}

/** Re-copy adventures/ → public/ when authors save YAML during `npm run dev`. */
export function syncAdventuresOnChange(): Plugin {
  let debounce: ReturnType<typeof setTimeout> | null = null;
  let syncing = false;
  let queued = false;

  const schedule = (server: { ws: { send: (payload: { type: string }) => void } }) => {
    if (debounce) {
      clearTimeout(debounce);
    }
    debounce = setTimeout(() => {
      debounce = null;
      if (syncing) {
        queued = true;
        return;
      }
      syncing = true;
      void runSyncAdventures()
        .then(() => {
          server.ws.send({ type: "full-reload" });
        })
        .catch((err) => {
          console.error("[sync-adventures]", err);
        })
        .finally(() => {
          syncing = false;
          if (queued) {
            queued = false;
            schedule(server);
          }
        });
    }, 400);
  };

  return {
    name: "sync-adventures-on-change",
    configureServer(server) {
      server.watcher.add(repoAdventuresDir);
      const onFsChange = (file: string) => {
        if (!file.startsWith(repoAdventuresDir)) {
          return;
        }
        if (!/\.(ya?ml|png|jpe?g|webp|gif|svg)$/i.test(file)) {
          return;
        }
        schedule(server);
      };
      server.watcher.on("change", onFsChange);
      server.watcher.on("add", onFsChange);
      server.watcher.on("unlink", onFsChange);
    },
  };
}