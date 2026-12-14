# Bundled Node.js (Windows redistributable)

This folder holds a **portable Node.js** copy so players and authors do **not** need to install Node from nodejs.org.

## For whoever builds the distribution ZIP

On a Windows machine with internet, from the repo root or `install\`:

```powershell
.\install\fetch-node-redist.ps1
```

Or double-click **`install\fetch-node-redist.bat`**.

This downloads the official **Node.js LTS zip** (MIT license) into:

`install/redist/win-x64/` (`node.exe`, `npm.cmd`, …)

Then zip the **entire project** including `install/redist/win-x64/` and ship it.

Optional ARM64 PCs:

```powershell
.\install\fetch-node-redist.ps1 -Arch arm64
```

## For end users

If `install\redist\win-x64\node.exe` exists:

- Run **`install\setup-machine.bat`** — no separate Node install.
- Run **`install\run-player.bat`** / **`install\run-studio.bat`**.

Install scripts prepend this folder to `PATH` automatically.

## Git

Binary contents are **gitignored** (large). CI or release maintainer runs `fetch-node-redist` before publishing the offline package.

## Version pin

Default version is set in `fetch-node-redist.ps1` (`-Version` parameter). After fetch, see `win-x64/NODE_REDIST_VERSION.txt`.