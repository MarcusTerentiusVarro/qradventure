@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0fetch-node-redist.ps1" %*
if errorlevel 1 (
  echo Fetch failed.
  pause
  exit /b 1
)
echo.
pause