# Build a full Windows distribution ZIP (offline-ready when node_modules + redist are present).
#
#   .\install\package-distribution-zip.ps1
#   .\install\package-distribution-zip.ps1 -OutputDir D:\Releases

param(
  [string]$OutputDir = ""
)

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$Root = Split-Path $InstallDir -Parent
$FolderName = Split-Path $Root -Leaf

if (-not $OutputDir) {
  $OutputDir = Split-Path $Root -Parent
}

$stamp = Get-Date -Format "yyyyMMdd-HHmm"
$zipName = "qr-adventure-windows-full-$stamp.zip"
$zipPath = Join-Path $OutputDir $zipName

Write-Host "QR Adventure — distribution ZIP" -ForegroundColor Cyan
Write-Host "Source: $Root"
Write-Host "Output: $zipPath"

function Require-Path($path, $hint) {
  if (-not (Test-Path $path)) {
    Write-Host "MISSING: $path" -ForegroundColor Red
    Write-Host $hint -ForegroundColor Yellow
    exit 1
  }
}

Require-Path (Join-Path $Root "package.json") "Run from the qr-adventure repository."
Require-Path (Join-Path $Root "node_modules") "Run install\setup-machine.bat first (npm install)."
Require-Path (Join-Path $InstallDir "redist\win-x64\node.exe") "Run install\fetch-node-redist.bat before packaging."
Require-Path (Join-Path $Root "packages\engine\dist\index.js") "Build engine: npm run build -w @qr-adventure/engine"

Set-Location $Root
Write-Host "Syncing adventures to player public folder..." -ForegroundColor DarkCyan
& npm run sync-adventures -w @qr-adventure/web | Out-Host
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

if (Test-Path $zipPath) {
  Remove-Item -Force $zipPath
}

$parent = Split-Path $Root -Parent
Set-Location $parent

$excludeGit = "--exclude=$FolderName/.git"
$excludeLog = "--exclude=$FolderName/install/setup-machine.log"
$excludeWebDist = "--exclude=$FolderName/apps/web/dist"
$excludeStudioDist = "--exclude=$FolderName/apps/studio/dist"

Write-Host "Creating ZIP (this may take several minutes)..." -ForegroundColor DarkCyan
& tar -acf $zipPath $excludeGit $excludeLog $excludeWebDist $excludeStudioDist $FolderName
if ($LASTEXITCODE -ne 0) {
  Write-Host "tar failed with exit code $LASTEXITCODE" -ForegroundColor Red
  exit $LASTEXITCODE
}

$sizeMb = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host ""
Write-Host "Done: $zipPath ($sizeMb MB)" -ForegroundColor Green
Write-Host "Recipient: extract, read install\CSOMAG-README.txt and README.hu.md" -ForegroundColor Green