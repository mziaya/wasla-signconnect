@echo off
title Wasla - Real-Time Algerian Sign Language Recognition
echo ========================================================
echo Wasla - SignConnect DZ (وصلة)
echo Live Camera Algerian Sign Language (LSA) Predictor
echo ========================================================
echo.
cd /d "%~dp0backend\ai"
echo Launching Live Camera Stream (Press 'q' or 'ESC' to exit)...
py -3.11 predict_lsa.py --camera
pause
