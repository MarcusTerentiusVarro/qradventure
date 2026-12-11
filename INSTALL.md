# QR Adventure — one-step install

Manual setup for the full stack:

| Component | Path |
|-----------|------|
| **Engine** | `packages/engine` |
| **Adventures** | `adventures/poc`, `adventures/black_tower` (+ `images/`) |
| **Player PWA** | `apps/web` (Hungarian UI) |
| **Adventure Studio** | `apps/studio` |

Studio is a full **adventure package** editor (aligned with `packages/engine` types): adventure meta, locations, objects, items, monsters, timers, events, conditions, puzzles, QR mappings, world map, validation. QR PNG ZIP export uses an in-repo bundle (no `jszip` / `qrcode` npm deps). Optional YAML **`design:`** (map node positions, passage links) is stored in the package for Studio; the **player runtime ignores it** — see [BACKLOG.md](./BACKLOG.md) (epic D0+). Map quality hints (missing layout coords, overlapping nodes, objects not in any room) show as **`DESIGN_WARNING`** notes in Validation; they do not block export. On the world map, adventures with **more than 50 nodes** use React Flow’s viewport culling and hide long node labels for performance.

## Requirements

- **Windows offline package:** bundled **Node.js** under `install/redist/win-x64/` (see below) — end users do **not** need nodejs.org
- **Otherwise:** Node.js 18+ ([nodejs.org](https://nodejs.org/))
- Network access for the first `npm install` (npm registry; project dependencies only)
- About **500 MB** disk for `node_modules` (typical), plus ~80 MB for bundled Node on Windows

### Bundle Node.js into the ZIP (maintainers)

Before distributing the project to machines without Node installed:

```powershell
.\install\fetch-node-redist.bat
# or: npm run bundle-node-redist
```

Ship **`install/redist/win-x64/`** with the project. Install scripts prepend it to `PATH`.  
Details: `install/redist/README.md` (official Node.js MIT license).

### Full distribution ZIP (maintainers)

After `setup-machine` (or `npm install`) and `fetch-node-redist`:

```powershell
.\install\package-distribution-zip.bat
# or: npm run package-zip
```

Creates `qr-adventure-windows-full-YYYYMMDD-HHMM.zip` in the **parent folder** of the repo (includes `node_modules`, bundled Node, adventures, install scripts). Recipients: `install\CSOMAG-README.txt` and **`README.hu.md`**.

No global tools beyond bundled or system Node/npm are required.

## Install (choose one)

### Machine without Cursor (recommended for authors / playtest PCs)

Plain Node.js only — see **`install\MACHINE-SETUP.txt`**.

| OS | First-time setup | Then run |
|----|------------------|----------|
| Windows | Double-click **`install\setup-machine.bat`** | `install\run-player.bat` / `install\run-studio.bat` |
| macOS / Linux | `./install/setup-machine.sh --quick` | `./install/run-player.sh` / `./install/run-studio.sh` |

Corporate npm TLS: add **`-InsecureNpm`** (Windows) or **`--insecure-npm`** (shell). Log: `install/setup-machine.log`.

### Windows — double-click (full setup)

1. Open the project folder in File Explorer.
2. Run **`install\install.bat`** (runs tests + production builds by default).

### Windows — PowerShell

```powershell
cd C:\path\to\qr_advenure
.\install\install.ps1
```

### macOS / Linux

```bash
cd /path/to/qr_advenure
chmod +x install/install.sh
./install/install.sh
```

### Any OS — npm script (from repo root)

```bash
cd /path/to/qr_advenure
npm run setup
```

## What the installer does

1. **`npm install`** — workspaces: `engine`, `web`, `studio`
2. **Build engine** — `tsc` in `packages/engine`
3. **Sync adventures** — `adventures/*` → `apps/web/public/adventures/` (including images)
4. **Tests** — engine + studio (`vitest`)
5. **Production builds** — player PWA + Studio (unless you skip below)

Entry point: `scripts/setup-framework.mjs` (also `npm run setup`).

## Options

Append to `install.ps1` / `install.sh` / `npm run setup --`:

| Flag | Effect |
|------|--------|
| `--dev-only` | Skip production builds (faster; use `npm run dev` / `dev:studio`) |
| `--skip-tests` | Skip test steps |
| `--skip-build` | Skip production builds only |
| `--insecure-npm` | Pass `npm install --strict-ssl=false` (corporate TLS / missing CA) |

Environment alternative for insecure npm: `QR_INSTALL_INSECURE_NPM=1`.

Examples:

```powershell
.\install\install.ps1 --dev-only
.\install\install.ps1 --insecure-npm --dev-only
```

```bash
./install/install.sh --dev-only
npm run setup -- --skip-tests --dev-only
```

## After install

| Task | Command | URL |
|------|---------|-----|
| Play adventures (dev) | `npm run dev` | http://localhost:5173 |
| Author in Studio (dev) | `npm run dev:studio` | http://localhost:5174 |
| Player production preview | `npm run preview -w @qr-adventure/web` | http://localhost:4173 |
| Studio production preview | `npm run preview -w @qr-adventure/studio` | http://localhost:4174 |
| All tests | `npm test` | — |
| Full production build | `npm run build` | — |

Bundled adventures (default demo: **Black Tower**, Hungarian in-game copy):

| Adventure | Install QR code | Browser install | Folder |
|-----------|-----------------|-----------------|--------|
| **Black Tower** (demo) | `BT-INSTALL` | `?install=black_tower` | `adventures/black_tower` |
| Locked Gate (short POC, English) | `POC-INSTALL` | `?install=poc_gate` | `adventures/poc` |

Timer text in stories: use `{timer:timer_id}` in location/object descriptions, or `{time}` in a `timer_active` condition’s **blocked entry message** (see Studio **Conditions**).

## Troubleshooting

**`npm install` / `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`**  
Re-run with `--insecure-npm`, or configure your corporate CA:

```bash
npm config set cafile C:\path\to\company-ca.pem
```

**`Failed to resolve import "qrcode"` or `"jszip"` (Studio)**  
Update to a tree that includes `apps/studio/src/vendor/qrcode-bundle.mjs`. From repo root: `npm install`, then `npm run dev:studio`.

**`workspaces @qr-adventure/studio ... no workspace folder present`**  
Run `npm install` from the **repository root** (folder with `package.json` and `apps/studio`).

**Port already in use**  
Change ports in `apps/web/vite.config.ts` (5173) or `apps/studio/vite.config.ts` (5174).

**Tests fail after local YAML edits**  
Fix validation in Studio → **Validation**, or run `npm test` and read the failure.

**Re-run after pulling updates**

```bash
npm run setup
```

Or `.\install\install.ps1` on Windows.

## Deploying built files

After a full setup (without `--dev-only`), static output is in:

- `apps/web/dist` — host as a static site (**HTTPS** recommended for camera QR scanning)
- `apps/studio/dist` — optional; Studio is mainly used on the authoring machine

The web build includes synced adventures under `dist/adventures/`.