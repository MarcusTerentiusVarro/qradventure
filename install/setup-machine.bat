@echo off
REM Standalone Windows setup — no Cursor required. Double-click this file.
call "%~dp0env.cmd"
cd /d "%~dp0\.."
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-machine.ps1" -Quick %*
if errorlevel 1 (
  echo.
  echo Setup failed. Open install\setup-machine.log for details.
  pause
  exit /b 1
)
echo.
pause