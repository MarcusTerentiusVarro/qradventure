# Resolves portable Node.js shipped under install/redist/ (Windows).

function Get-QrInstallDir {
  return Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
}

function Get-QrBundledNodeDir {
  param([string]$InstallDir = (Split-Path $PSScriptRoot -Parent))

  $arch = $env:PROCESSOR_ARCHITECTURE
  $suffix = if ($arch -eq "ARM64") { "win-arm64" } else { "win-x64" }
  $root = Join-Path $InstallDir "redist\$suffix"
  if (Test-Path (Join-Path $root "node.exe")) {
    return $root
  }
  return $null
}

function Enable-QrBundledNode {
  param([string]$InstallDir = (Split-Path $PSScriptRoot -Parent))

  $root = Get-QrBundledNodeDir -InstallDir $InstallDir
  if (-not $root) {
    return $false
  }
  $env:QR_NODE_ROOT = $root
  $env:PATH = "$root;$env:PATH"
  return $true
}

function Test-QrNodeReady {
  param([int]$MinMajor = 18)

  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    return $false
  }
  $ver = & node -p "process.versions.node"
  $major = [int]($ver.Split(".")[0])
  return $major -ge $MinMajor
}