@echo off
title Wasla - Algerian Sign Language AI Backend
echo ========================================================
echo Wasla - SignConnect DZ (وصلة)
echo Algerian Sign Language (LSA) Deep Learning Backend
echo ========================================================
echo.
cd /d "%~dp0backend"
echo Starting FastAPI AI Engine on http://localhost:8000 ...
py -3.11 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
