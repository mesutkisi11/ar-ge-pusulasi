@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js bulunamadi. https://nodejs.org adresinden kurun. & pause & exit /b 1)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:5173"
node server\sunucu.mjs
pause
