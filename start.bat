@echo off
cd /d "%~dp0"
echo ===================================================
echo   Starting SkyWings Flight Booking Platform...
echo ===================================================
echo Opening browser at http://localhost:5173
start "" http://localhost:5173
npm run dev
pause
