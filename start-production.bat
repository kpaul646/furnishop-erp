@echo off
title FurniShop ERP Server
color 0B
echo ============================================
echo    FurniShop ERP - Production Server
echo ============================================
echo.
echo Starting server on http://localhost:3000
echo.

cd /d "%~dp0backend"

set NODE_ENV=production

echo Checking database connection...
node -e "const db=require('./src/config/database'); db.raw('SELECT 1').then(()=>{console.log('Database connected successfully'); process.exit(0)}).catch(e=>{console.error('Database connection failed:', e.message); process.exit(1)})"

if errorlevel 1 (
    echo.
    echo ERROR: Database connection failed. Please check your .env file.
    pause
    exit /b 1
)

echo.
echo Starting server...
echo Press Ctrl+C to stop
echo.

node src/server.js

pause
