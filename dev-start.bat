@echo off
echo.
echo ========================================
echo  Verdant Development Environment
echo ========================================
echo.
echo This script will start both frontend and backend servers.
echo.
echo IMPORTANT: This will open 2 new terminal windows
echo.
pause

REM Start backend
start cmd /k "cd /d %CD%\backend && npm start"

REM Wait a moment for backend to start
timeout /t 2 /nobreak

REM Start frontend
start cmd /k "cd /d %CD%\frontend && npm start"

echo.
echo ========================================
echo  Servers Starting...
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:5000/api
echo.
echo Press Ctrl+C in either terminal to stop that server
echo.
