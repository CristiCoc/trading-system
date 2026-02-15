@echo off
echo ============================================
echo Bitcoin Day Trader Pro - Local Server
echo ============================================
echo.
echo Starting server on http://localhost:8000
echo.
echo Instructions:
echo 1. Open browser
echo 2. Go to: http://localhost:8000/Bitcoin_prediction_COMPLETE.html
echo 3. Press START
echo.
echo To stop server: Press Ctrl+C
echo.
echo ============================================
echo.

cd /d "%~dp0"
python -m http.server 8000

pause
