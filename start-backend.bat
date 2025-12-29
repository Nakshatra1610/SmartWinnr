@echo off
echo ========================================
echo   Chat App - Backend Startup Check
echo ========================================
echo.

echo Checking if backend is configured...
echo.

cd backend

echo [1/3] Checking if .env file exists...
if exist .env (
    echo ✓ .env file found
) else (
    echo ✗ .env file not found!
    echo Please create backend/.env file first
    pause
    exit /b 1
)

echo.
echo [2/3] Installing dependencies (if needed)...
call npm install --silent

echo.
echo [3/3] Starting backend server...
echo.
echo ========================================
echo   Backend Server Starting...
echo ========================================
echo.
echo If you see "MongoDB Connected", you're good to go!
echo If you see connection errors, check QUICK_START.md
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js
