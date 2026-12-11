# Download official Node.js Windows zip into install/redist/ (for distribution packages).
# Run once on a machine WITH internet before zipping the project for offline users.
#
#   .\install\fetch-node-redist.ps1
#   .\install\fetch-node-redist.ps1 -Version 22.12.0

param(
  [string]$Version = "22.12.0",
  [ValidateSet("x64", "arm64")]
  [string]$Arch = "x64"
)

$ErrorActionPreference = "Stop"
$InstallDir = $PSScriptRoot
$Platform = if ($Arch -eq "arm64") { "win-arm64" } else { "win-x64" }
$Dest = Join-Path $InstallDir "redist\$Platform"
$ZipName = "node-v$Version-$Platform.zip"
$Url = "https://nodejs.org/dist/v$Version/$ZipName"
$TempZip = Join-Path $env:TEMP $ZipName
$ExtractDir = Join-Path $env:TEMP "node-redist-extract-$Platform"

Write-Host "Downloading Node.js $Version ($Platform)..." -ForegroundColor Cyan
Write-Host $Url

Invoke-WebRequest -Uri $Url -OutFile $TempZip -UseBasicParsing

if (Test-Path $ExtractDir) {
  Remove-Item -Recurse -Force $ExtractDir
}
if (Test-Path $Dest) {
  Remove-Item -Recurse -Force $Dest
}
New-Item -ItemType Directory -Force -Path $Dest | Out-Null

Expand-Archive -Path $TempZip -DestinationPath $ExtractDir -Force
$Inner = Get-ChildItem -Path $ExtractDir -Directory | Select-Object -First 1
if (-not $Inner) {
  throw "Unexpected zip layout from nodejs.org"
}

Copy-Item -Path (Join-Path $Inner.FullName "*") -Destination $Dest -Recurse -Force
Set-Content -Path (Join-Path $Dest "NODE_REDIST_VERSION.txt") -Value $Version -Encoding utf8

Remove-Item -Recurse -Force $ExtractDir -ErrorAction SilentlyContinue
Remove-Item -Force $TempZip -ErrorAction SilentlyContinue

$nodeExe = Join-Path $Dest "node.exe"
& $nodeExe -v
Write-Host "Bundled Node ready at: $Dest" -ForegroundColor Green
Write-Host "Ship this folder with the project ZIP. Users run install\setup-machine.bat without installing Node." -ForegroundColor Green