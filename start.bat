@echo off
echo ========================================================
echo  Starting AI Workforce Commander (Native Local Mode)
echo ========================================================
echo.

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000...
start "AI Workforce - Backend" cmd /k "cd backend && python run.py"

echo [2/2] Starting React Frontend on http://localhost:3000...
start "AI Workforce - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo  Both services launched in separate windows!
echo  Backend:  http://127.0.0.1:8000 (API Docs: http://127.0.0.1:8000/docs)
echo  Frontend: http://localhost:3000
echo ========================================================
