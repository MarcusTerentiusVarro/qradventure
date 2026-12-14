# Install git hooks from install/hooks/ (post-commit → sync bundle export).
#
#   .\install\setup-git-hooks.ps1

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$Root = Split-Path $InstallDir -Parent
$GitHooks = Join-Path $Root ".git\hooks"
$SrcHooks = Join-Path $InstallDir "hooks"

if (-not (Test-Path $GitHooks)) {
  Write-Host "No .git/hooks at $Root — not a git clone?" -ForegroundColor Red
  exit 1
}

foreach ($hook in Get-ChildItem $SrcHooks -File) {
  $dest = Join-Path $GitHooks $hook.Name
  Copy-Item -Force $hook.FullName $dest
  Write-Host "Installed hook: $($hook.Name)" -ForegroundColor Green
}

Write-Host ""
Write-Host "Done. Each commit will update sync-out/qradventure-sync-latest.bundle" -ForegroundColor Green
Write-Host "See install/SYNC-WORKFLOW.md" -ForegroundColor DarkCyan