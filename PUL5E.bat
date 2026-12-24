@echo off
title PUL5E - Stream Health Monitor
cd /d "%~dp0"

echo ========================================
echo   PUL5E - Stream Health Monitor
echo   Developed by PH4N70M
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed.
    echo Download Node.js from https://nodejs.org/
    pause
    exit /b 1
)

node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 (
    echo [ERROR] Node.js 22 or newer is required.
    pause
    exit /b 1
)

if not exist "node_modules\obs-websocket-js\package.json" (
    echo [PUL5E] Installing dependencies...
    call npm ci
    if errorlevel 1 (
        echo [ERROR] Dependency installation failed.
        pause
        exit /b 1
    )
)

echo.
echo Make sure OBS Studio is running.
echo.

powershell.exe -NoProfile -Command "$secure = Read-Host 'OBS WebSocket Password' -AsSecureString; try { $env:OBS_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password; $env:PUL5E_OPEN_BROWSER = '1'; & node src/index.js; exit $LASTEXITCODE } finally { Remove-Item Env:OBS_PASSWORD -ErrorAction SilentlyContinue; $secure.Dispose() }"

echo.
echo [PUL5E] Session ended.
pause