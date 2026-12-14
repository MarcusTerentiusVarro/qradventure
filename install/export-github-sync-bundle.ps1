# Export commits not yet on GitHub as a portable .bundle (for push from another network/PC).
#
#   .\install\export-github-sync-bundle.ps1
#   .\install\export-github-sync-bundle.ps1 -OutputDir D:\Google Drive\qradventure\sync-out
#
# Default output: <repo>/sync-out/ (+ qradventure-sync-latest.bundle)
# Set QR_SYNC_OUT_DIR to override the output directory.

param(
  [string]$OutputDir = "",
  [switch]$Quiet
)

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$Root = Split-Path $InstallDir -Parent

if (-not $OutputDir) {
  $envDir = $env:QR_SYNC_OUT_DIR
  if ($envDir) {
    $OutputDir = $envDir
  } else {
    $OutputDir = Join-Path $Root "sync-out"
  }
}

Set-Location $Root
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

function Say([string]$text, [string]$color = "Gray") {
  if (-not $Quiet) {
    Write-Host $text -ForegroundColor $color
  }
}

if (-not (git rev-parse --is-inside-work-tree 2>$null)) {
  Write-Host "Not a git repository: $Root" -ForegroundColor Red
  exit 1
}

$upstream = "origin/main"
if (-not (git rev-parse --verify $upstream 2>$null)) {
  Say "Fetching origin/main (refresh tracking ref)..." "DarkCyan"
  git fetch origin main 2>&1 | Out-Host
}

if (-not (git rev-parse --verify $upstream 2>$null)) {
  Write-Host "Missing $upstream. Add remote: git remote add origin https://github.com/MarcusTerentiusVarro/qradventure.git" -ForegroundColor Red
  exit 1
}

$ahead = (git rev-list --count "${upstream}..HEAD" 2>$null)
if ($ahead -eq "0") {
  Say "No commits ahead of $upstream. Nothing to export." "Yellow"
  exit 0
}

$stamp = Get-Date -Format "yyyyMMdd-HHmm"
$bundleName = "qradventure-sync-$stamp.bundle"
$bundlePath = Join-Path $OutputDir $bundleName
$latestPath = Join-Path $OutputDir "qradventure-sync-latest.bundle"

git bundle create $bundlePath "${upstream}..HEAD"
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

Copy-Item -Force $bundlePath $latestPath

$mb = [math]::Round((Get-Item $bundlePath).Length / 1MB, 2)
Say ""
Say "Created: $bundlePath ($mb MB, $ahead commit(s))" "Green"
Say "Latest:  $latestPath" "Green"
Say "Copy sync-out to GDrive / home PC, then: .\install\import-github-sync-bundle.ps1 -Latest" "DarkCyan"