@echo off
title FurniShop ERP - Development Mode
color 0A
echo ============================================
echo    FurniShop ERP - Development Mode
echo ============================================
echo.

cd /d "%~dp0"

echo Starting Backend on http://localhost:3000...
start "FurniShop Backend" cmd /k "cd backend && node src/server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend on http://localhost:5173...
start "FurniShop Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================
echo Both servers are starting...
echo.
echo Backend:  http://localhost:3000
echo Frontend: http://localhost:5173
echo ============================================
echo.
echo Close the server windows to stop the system.
echo.

pause
