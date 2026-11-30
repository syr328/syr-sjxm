@echo off
REM ============================================================
REM 姓名：桑英锐 ^| 学号：24006380212 ^| 时间：2026-11-30 ^| 大模型：DeepSeek-V4.1-Flash
REM 文件说明：一键启动华为商城 App 后端服务（Node.js + Express，端口 8212）
REM ============================================================
cd /d "%~dp0backend"

if not exist "node_modules" (
    echo [INFO] Installing backend dependencies with cnpm ...
    call cnpm i
    if errorlevel 1 (
        echo [INFO] cnpm failed, trying npm ...
        call npm i
    )
)

echo [INFO] Starting backend server: http://localhost:8212
echo [INFO] Keep this window open. Press Ctrl+C to stop the server.
echo.

node sang_server.js

echo.
echo [INFO] Server stopped. Press any key to close this window.
pause >nul
