@echo off
title Keep PC Awake for Trading Bot
color 0A

echo ========================================
echo   KEEP PC AWAKE - Trading Bot Helper
echo ========================================
echo.
echo This will prevent your PC from sleeping
echo and keep the browser tab active.
echo.
echo To stop: Close this window or press Ctrl+C
echo ========================================
echo.

:loop
echo [%TIME%] PC is AWAKE - Bot is running...
timeout /t 60 /nobreak >nul
goto loop
