# QR Adventure — POC

Playable proof-of-concept for the QR Adventure Engine: hand-authored YAML, TypeScript runtime, simple PWA UI.

## Quick start (PC)

```bash
npm install
npm test
npm run dev
```

Open **http://localhost:5173** in your browser.

Use **Simulate scan** to walk through the demo adventure without a camera.

## Demo flow

1. **Simulate scan** → `POC-ENTRANCE` (Courtyard).
2. Tap **Weathered Chest** or simulate `POC-CHEST`.
3. Try **POC-VAULT** (blocked until you have the Bronze Key).
4. **POC-VAULT** again after opening the chest.
5. Refresh the page — progress should remain (**Reset save** clears it).

## Real QR

Encode plain text **`POC-ENTRANCE`** (or other `code` values from `adventures/poc/adventure.yaml`) in any QR generator. **Scan QR** uses the device camera; browsers usually require **HTTPS** when not on `localhost`.

## Project layout

| Path | Role |
|------|------|
| `packages/engine` | Pure runtime (parse, conditions, events, QR resolve) — for future Studio reuse |
| `apps/web` | Vite + React PWA shell |
| `adventures/poc/adventure.yaml` | Hand-edited POC content |

## Scripts

- `npm test` — engine unit tests
- `npm run dev` — web dev server (LAN-friendly for phones)
- `npm run build` — production build

## Offline (production build)

The service worker is enabled in **production** builds, not during `npm run dev`.

```bash
npm run build
npm run preview -w @qr-adventure/web
```

Open the URL shown (usually **http://localhost:4173**), play once, then try offline mode in DevTools or airplane mode. Saves still use `localStorage`.