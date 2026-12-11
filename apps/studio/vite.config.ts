/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

function serveAdventuresPlugin(): Plugin {
  const adventuresRoot = path.resolve(__dirname, "../../adventures");
  return {
    name: "serve-adventures",
    configureServer(server) {
      server.middlewares.use("/adventures", (req, res, next) => {
        const urlPath = decodeURIComponent(req.url?.split("?")[0] ?? "");
        if (!urlPath || urlPath.includes("..")) {
          next();
          return;
        }
        const filePath = path.normalize(path.join(adventuresRoot, urlPath.replace(/^\//, "")));
        if (!filePath.startsWith(adventuresRoot)) {
          res.statusCode = 403;
          res.end();
          return;
        }
        try {
          if (!existsSync(filePath) || !statSync(filePath).isFile()) {
            next();
            return;
          }
        } catch {
          next();
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        const types: Record<string, string> = {
          ".svg": "image/svg+xml",
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".webp": "image/webp",
          ".yaml": "text/yaml",
        };
        res.setHeader("Content-Type", types[ext] ?? "application/octet-stream");
        createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveAdventuresPlugin()],
  resolve: {
    alias: {
      "@qr-adventure/engine": path.resolve(
        __dirname,
        "../../packages/engine/src/index.ts",
      ),
    },
  },
  server: {
    host: true,
    port: 5174,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});