@echo off
title Kirana Connect - Next.js Frontend
echo ========================================================
echo   Starting Kirana Connect Next.js Frontend
echo   Listening on: http://localhost:3000
echo ========================================================
cd /d "%~dp0frontend"
call npm run dev
pause
