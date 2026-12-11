@echo off
REM Prepend bundled Node.js to PATH when install\redist\win-x64 is present.
set "QR_INSTALL_DIR=%~dp0"
if exist "%QR_INSTALL_DIR%redist\win-x64\node.exe" (
  set "PATH=%QR_INSTALL_DIR%redist\win-x64;%PATH%"
  set "QR_NODE_ROOT=%QR_INSTALL_DIR%redist\win-x64"
  goto :done
)
if exist "%QR_INSTALL_DIR%redist\win-arm64\node.exe" (
  set "PATH=%QR_INSTALL_DIR%redist\win-arm64;%PATH%"
  set "QR_NODE_ROOT=%QR_INSTALL_DIR%redist\win-arm64"
)
:done