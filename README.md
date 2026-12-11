<<<<<<< HEAD
# QR Adventure — POC

Playable proof-of-concept for the QR Adventure Engine: hand-authored YAML, TypeScript runtime, simple PWA UI.

**Magyar útmutató:** [README.hu.md](./README.hu.md) (telepítés, kaland betöltése, Player + Studio).

## One-step install (manual)

See **[INSTALL.md](./INSTALL.md)** for full details.

**No Cursor on the machine:** read `install/MACHINE-SETUP.txt` — Windows: `install\setup-machine.bat`  
**Windows (full):** `install\install.bat` or `.\install\install.ps1`  
**macOS / Linux:** `./install/install.sh` or `./install/setup-machine.sh --quick`  
**Any OS:** `npm run setup` (from this folder, after Node 18+ is installed)

Fast dev-only setup: `npm run setup -- --dev-only`

## Quick start (after setup)

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

Use **Simulate scan** to walk through the demo adventure without a camera.

## Adventure Studio (authoring)

```bash
npm run dev:studio
```

Open **http://localhost:5174**. Create or **Open…** an `adventure.yaml`, edit the full package in the sidebar (locations, events, conditions, timers, monsters, puzzles, QR, world map), and **Export YAML** when validation passes. Copy exported files into `adventures/<your_folder>/` and run `npm run sync-adventures -w @qr-adventure/web` (or full `npm run setup`) before play-testing in the PWA.

- **QR codes** → **Download QR ZIP**: labelled PNGs (tag under code; file name = tag).
- **World map**: locations, objects, items, monsters (blocking / random encounters).

## Demo flow

Default demo is **Black Tower** (`?install=black_tower`; Hungarian copy in-game). You can also pick **Locked Gate** (`?install=poc_gate`).

**Black Tower (demo):** **Begin** → **BT-GROUNDS** → **BT-LIBRARY** + **BT-BOOK** + **BT-SWORD** + **BT-RUNE** (e.g. *fekete torony*) → wait for seal → **BT-CRYPT** (orc) → **BT-CROWN**.

**Locked Gate (POC):** **Begin** → **POC-GATE** / **POC-ENTRANCE** → **POC-CHEST** → wait for dust → **POC-VAULT** → **POC-RELIC**.

Progress is saved in `localStorage`; the adventure **package YAML** is stored in **IndexedDB** after install.

## Real QR

Encode plain text **`POC-ENTRANCE`** (or other `code` values from `adventures/poc/adventure.yaml`) in any QR generator. **Scan QR** uses the device camera; browsers usually require **HTTPS** when not on `localhost`.

## Backlog

Interactive world map (Studio + Player): **[BACKLOG.md](./BACKLOG.md)**.

## Project layout

| Path | Role |
|------|------|
| `packages/engine` | Pure runtime (parse, conditions, events, QR resolve) — shared by web & Studio |
| `apps/studio` | **QR Adventure Studio** — visual authoring, validation, YAML export |
| `apps/web` | Vite + React PWA shell |
| `adventures/poc/adventure.yaml` | Short POC demo (`POC-*` QR codes) |
| `adventures/black_tower/adventure.yaml` | Spec reference adventure (`BT-*` QR codes) |

## Scripts

- `npm run setup` — full framework install (same as `install/install.ps1`)
- `npm test` — engine + Studio tests
- `npm run dev` — web dev server (LAN-friendly for phones)
- `npm run dev:studio` — Adventure Studio dev server
- `npm run build` — engine + sync adventures + production builds

## Reinstall after YAML updates

The adventure file is copied into the app at build/dev time and stored in **IndexedDB** when you install. If content changed (e.g. infirmary heal), refresh the package:

1. In play mode, open **Developer only** → **Reinstall / switch adventure (debug)** → pick **Black Tower** or **Locked Gate** on the list → **Continue** on the install screen.
2. Or open `?install=black_tower` in the browser (same flow).
3. Or scan install QR text **`BT-INSTALL`** when that flow is wired from the scanner on the home screen.

`npm run dev` runs `sync-adventures` so `adventures/poc/adventure.yaml` is served from `public/adventures/poc/`.

## Offline (production build)

The service worker is enabled in **production** builds, not during `npm run dev`.

```bash
npm run build
npm run preview -w @qr-adventure/web
```

Open the URL shown (usually **http://localhost:4173**), **install** the adventure once while online, then play. After that, the app shell and package YAML are cached; gameplay and resume work offline (save + IndexedDB package). DevTools → Application → check IndexedDB `qr-adventure-packages` after install.
=======
# qradventure
qr based ar adventure game
>>>>>>> 08b6da17b0fb503b7e73f40a4a471f8c7e35f8a8
