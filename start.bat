@echo off
echo ========================================================
echo  AI Workforce Commander — BASE PAPER REPLICATION
echo  Starting All Services (No Docker Required)
echo ========================================================
echo.

set SCRIPT_DIR=%~dp0

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000...
start "AI Workforce - Backend" cmd /k "cd /d "%SCRIPT_DIR%backend" && python run.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting React Frontend on http://localhost:3000...
start "AI Workforce - Frontend" cmd /k "cd /d "%SCRIPT_DIR%frontend" && npm run dev"

echo.
echo ========================================================
echo  Both services launched in separate windows!
echo  Backend:  http://127.0.0.1:8000
echo  API Docs: http://127.0.0.1:8000/docs
echo  Frontend: http://localhost:3000 or :3001
echo ========================================================
echo.
pause
