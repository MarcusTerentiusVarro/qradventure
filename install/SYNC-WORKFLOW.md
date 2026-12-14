# Two-computer GitHub sync (Zscaler-safe)

**Work PC** cannot `git push` to GitHub (corporate proxy). **Home PC** can push.

## One-time setup

### Work PC (this machine)

```powershell
cd C:\Users\rakoszic\Projects\qradventure   # or qr_advenure
.\install\setup-git-hooks.ps1
```

Optional: put the repo (or only the `sync-out` folder) in **Google Drive** so bundles copy automatically.

### Home PC (“mother computer”)

1. Clone the repo from GitHub (or copy the GDrive folder).
2. Ensure `git remote` points at `https://github.com/MarcusTerentiusVarro/qradventure.git`.
3. After each sync from work, run import + push (below).

## Every change

### 1. Work PC — commit (Cursor or terminal)

Any `git commit` **automatically** refreshes:

- `sync-out/qradventure-sync-latest.bundle` (copy this to GDrive / home)
- `sync-out/qradventure-sync-YYYYMMDD-HHmm.bundle` (archive copy)

Manual export:

```powershell
.\install\export-github-sync-bundle.ps1
```

### 2. Copy bundle to home PC

**Recommended:** GDrive-sync the repo folder. Then the file is already at:

`…\qradventure\sync-out\qradventure-sync-latest.bundle`

(same path on both PCs if the project lives in the same GDrive directory).

You can also copy only the `.bundle` file into the **same** `sync-out\` folder in the home clone.

### 3. Home PC — import + push

```powershell
cd C:\path\to\qradventure
.\install\import-github-sync-bundle.ps1 -Latest
git push -u origin main
```

### 4. Work PC — catch up (after home pushed)

```powershell
git fetch origin main
```

---

**Tip:** Keep `origin/main` accurate on the work PC (`git fetch origin main`) so bundles only contain commits GitHub does not have yet.