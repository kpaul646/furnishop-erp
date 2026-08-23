@echo off
echo Starting FurniShop ERP...
echo.

echo Starting Backend...
cd backend
start "FurniShop Backend" cmd /c "node src/server.js"
cd ..

echo Starting Frontend...
cd frontend
start "FurniShop Frontend" cmd /c "npm run dev"
cd ..

echo.
echo FurniShop ERP is starting!
echo Backend: http://localhost:3000
echo Frontend: http://localhost:5173
echo.
pause
