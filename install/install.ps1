# QR Adventure — one-step framework install (Windows PowerShell)
# Run from anywhere:  .\install\install.ps1
# Or from repo root:  .\install\install.ps1 --dev-only

$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
. (Join-Path $PSScriptRoot "lib\bundled-node.ps1")
Enable-QrBundledNode -InstallDir $PSScriptRoot | Out-Null
Set-Location $Root

Write-Host "QR Adventure framework install (repo: $Root)" -ForegroundColor Cyan

node scripts/setup-framework.mjs @args
if ($LASTEXITCODE -ne 0) {
  Write-Host "Install failed (exit $LASTEXITCODE)." -ForegroundColor Red
  exit $LASTEXITCODE
}

Write-Host "Done." -ForegroundColor Green