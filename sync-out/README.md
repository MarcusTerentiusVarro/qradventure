# Sync bundles (not committed to Git)

After each **commit** on the work PC, scripts write:

- `qradventure-sync-latest.bundle` — use this on the home PC with `import-github-sync-bundle.ps1 -Latest`
- `qradventure-sync-YYYYMMDD-HHmm.bundle` — optional archive

Copy via **Google Drive** (sync this folder) or manually. On the home machine, place the file in **this same folder** inside your `qradventure` clone, then run the import script.

See [install/SYNC-WORKFLOW.md](../install/SYNC-WORKFLOW.md).