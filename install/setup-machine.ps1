# QR Adventure — standalone machine setup (Windows, no Cursor IDE required)
#
# Copy or clone this repository to the machine, then run ONE of:
#   Double-click:  install\setup-machine.bat
#   PowerShell:    .\install\setup-machine.ps1
#   Quick dev:       .\install\setup-machine.ps1 -Quick
#   Corporate TLS:   .\install\setup-machine.ps1 -InsecureNpm -Quick
#
param(
  [switch]$Quick,
  [switch]$InsecureNpm,
  [switch]$SkipTests,
  [switch]$SkipBuild,
  [switch]$Full
)

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$Root = Split-Path $InstallDir -Parent
$LogFile = Join-Path $InstallDir "setup-machine.log"

function Write-Log($msg) {
  $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $msg"
  Add-Content -Path $LogFile -Value $line
  Write-Host $msg
}

Set-Location $Root
Write-Log "QR Adventure machine setup — repo: $Root"
Write-Log "Log file: $LogFile"

. (Join-Path $InstallDir "lib\bundled-node.ps1")
if (Enable-QrBundledNode -InstallDir $InstallDir) {
  $bundled = Get-QrBundledNodeDir -InstallDir $InstallDir
  Write-Log "Using bundled Node.js at $bundled"
}

# --- Preflight: Node.js ---
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  Write-Host @"

Node.js was not found.

Either:
  • Run install\fetch-node-redist.bat on the distribution PC (before ZIP), and include
    install\redist\win-x64\ in the package you ship, OR
  • Install Node.js 18+ from https://nodejs.org/

"@ -ForegroundColor Red
  exit 1
}

$nodeVer = & node -p "process.versions.node"
$nodeMajor = [int]($nodeVer.Split(".")[0])
Write-Log "Node $nodeVer"
if ($nodeMajor -lt 18) {
  Write-Host "Node.js 18+ required (found $nodeVer)." -ForegroundColor Red
  exit 1
}

$npmVer = & npm --version 2>$null
if (-not $npmVer) {
  Write-Host "npm is missing. Reinstall Node.js from https://nodejs.org/" -ForegroundColor Red
  exit 1
}
Write-Log "npm $npmVer"

if (-not (Test-Path (Join-Path $Root "package.json"))) {
  Write-Host "This script must live in install\ under the qr-adventure repo root." -ForegroundColor Red
  exit 1
}

# --- Build args for setup-framework.mjs ---
$setupArgs = @()
if ($Quick) {
  $setupArgs += "--dev-only", "--skip-tests"
  Write-Log "Quick mode: dev dependencies + engine + adventure sync only"
}
if ($InsecureNpm) {
  $setupArgs += "--insecure-npm"
  $env:QR_INSTALL_INSECURE_NPM = "1"
  Write-Log "Using npm --strict-ssl=false (corporate CA workaround)"
}
if ($SkipTests) { $setupArgs += "--skip-tests" }
if ($SkipBuild) { $setupArgs += "--skip-build" }
if ($Full) {
  $setupArgs = @()
  Write-Log "Full mode: install, tests, production builds"
}

Write-Log "Running: node scripts/setup-framework.mjs $($setupArgs -join ' ')"
& node scripts/setup-framework.mjs @setupArgs
$code = $LASTEXITCODE
if ($code -ne 0) {
  Write-Log "Setup failed with exit code $code"
  Write-Host "Setup failed. See $LogFile" -ForegroundColor Red
  exit $code
}

Write-Log "Setup completed successfully"
Write-Host @"

================================================================================
Setup finished. This machine does not need Cursor.

Player (adventures):  install\run-player.bat   or   npm run dev
Studio (authoring):     install\run-studio.bat   or   npm run dev:studio

  Player:  http://localhost:5173
           Demo install: http://localhost:5173/?install=black_tower
  Studio:  http://localhost:5174

Full install later (tests + production builds):
  .\install\setup-machine.ps1 -Full

Help: INSTALL.md and install\MACHINE-SETUP.txt
================================================================================

"@ -ForegroundColor Green