@echo off
call "%~dp0env.cmd"
cd /d "%~dp0\.."
echo Adventure Studio — http://localhost:5174
echo Close this window to stop the server.
call npm run dev:studio
pause