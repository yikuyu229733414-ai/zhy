rem 姓名：张浩扬 学号：24001010302 时间：2026-12-03 大模型：Xiaomi MiMo-V2.6-Pro
@echo off
title 知乎网站模仿 - 后端服务
cd /d "%~dp0backend"
if not exist "app.js" (
  echo [错误] 未找到 backend\app.js，请在 da xiang mu 目录下运行本脚本。
  pause
  exit /b 1
)
echo ============================================
echo   知乎网站模仿（期末大作业）后端启动中
echo   服务地址: http://localhost:8303
echo   按 Ctrl+C 可停止服务
echo ============================================
node app.js
pause