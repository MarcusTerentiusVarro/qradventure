# Apply a sync bundle from the work PC (run on home PC where git push works).
#
#   .\install\import-github-sync-bundle.ps1 -Latest
#   .\install\import-github-sync-bundle.ps1 -BundlePath .\sync-out\qradventure-sync-latest.bundle
#
# Then: git push -u origin main

param(
  [string]$BundlePath = "",
  [switch]$Latest,
  [string]$RepoPath = ""
)

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$DefaultRoot = Split-Path $InstallDir -Parent

if ($Latest) {
  $BundlePath = Join-Path $DefaultRoot "sync-out\qradventure-sync-latest.bundle"
}

if (-not $BundlePath) {
  Write-Host "Use -Latest or -BundlePath <file.bundle>" -ForegroundColor Red
  exit 1
}

if (-not (Test-Path $BundlePath)) {
  Write-Host "Bundle not found: $BundlePath" -ForegroundColor Red
  Write-Host "Copy the file from the work PC into sync-out\ on this clone (GDrive is easiest)." -ForegroundColor Yellow
  exit 1
}

if (-not $RepoPath) {
  $RepoPath = $DefaultRoot
}

git bundle verify $BundlePath 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

if (-not (Test-Path (Join-Path $RepoPath ".git"))) {
  Write-Host "Not a git repo: $RepoPath" -ForegroundColor Red
  exit 1
}

Set-Location $RepoPath
$tmpRef = "refs/tmp/qradventure-sync-import"

Write-Host "Importing bundle into $RepoPath ..." -ForegroundColor DarkCyan
git fetch $BundlePath HEAD:$tmpRef 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

$currentBranch = (git rev-parse --abbrev-ref HEAD 2>$null)
if ($currentBranch -ne "main") {
  git checkout main 2>&1 | Out-Host
  if ($LASTEXITCODE -ne 0) {
    git checkout -B main 2>&1 | Out-Host
  }
}

git merge --ff-only $tmpRef 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  Write-Host "Fast-forward merge failed — resolve manually (branch diverged)." -ForegroundColor Red
  git merge $tmpRef --no-edit 2>&1 | Out-Host
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
}

git update-ref -d $tmpRef 2>$null

Write-Host "Local main updated from bundle." -ForegroundColor Green
Write-Host "Next: git push -u origin main" -ForegroundColor Green