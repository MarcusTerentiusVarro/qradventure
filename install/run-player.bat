@echo off
call "%~dp0env.cmd"
cd /d "%~dp0\.."
echo QR Adventure Player — http://localhost:5173
echo Close this window to stop the server.
call npm run dev
pause