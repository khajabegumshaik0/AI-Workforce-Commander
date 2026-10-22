# AI Workforce Commander - Native PowerShell Launcher
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host " Starting AI Workforce Commander (Native Local Mode)" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/2] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python run.py"

Write-Host "[2/2] Starting React Frontend on http://localhost:3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "Both services launched successfully in separate terminal windows!" -ForegroundColor Yellow
Write-Host "Backend API: http://127.0.0.1:8000 (Docs: http://127.0.0.1:8000/docs)" -ForegroundColor Gray
Write-Host "Frontend UI: http://localhost:3000" -ForegroundColor Gray
