rem Name: Zhang Haoyang (24001010302) | Model: MiMo-V2.6-Pro | Time: 2026-12-03
rem Function: start the backend of the Zhihu-clone course project (port 8303)
@echo off
title Zhihu-Clone Backend (port 8303)
cd /d "%~dp0backend"
if not exist "app.js" (
  echo [ERROR] backend\app.js not found. Please run this bat inside the "da xiang mu" folder.
  pause
  exit /b 1
)
echo ============================================
  echo   Zhihu-Clone backend is starting...
  echo   URL : http://localhost:8303
  echo   Stop: press Ctrl+C or close this window
echo ============================================
node app.js
pause
