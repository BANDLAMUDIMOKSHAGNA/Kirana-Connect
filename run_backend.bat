@echo off
title Kirana Connect - FastAPI Backend Server
echo ========================================================
echo   Starting Kirana Connect FastAPI Backend (Python)
echo   Listening on: http://127.0.0.1:8000
echo   API Docs / Swagger: http://127.0.0.1:8000/docs
echo ========================================================
cd /d "%~dp0backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pause
