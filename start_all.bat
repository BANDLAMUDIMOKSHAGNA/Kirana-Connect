@echo off
title Kirana Connect - Full Stack Launcher
echo ========================================================
echo   Launching Kirana Connect Full-Stack Application
echo ========================================================
echo 1. Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "Kirana Connect Backend" cmd /c "%~dp0run_backend.bat"

echo 2. Launching Next.js Frontend on http://localhost:3000 ...
start "Kirana Connect Frontend" cmd /c "%~dp0run_frontend.bat"

echo.
echo Both servers launched in separate windows!
echo - Frontend: http://localhost:3000
echo - Swagger Docs: http://127.0.0.1:8000/docs
echo.
pause
