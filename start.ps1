# AI Workforce Commander — BASE PAPER REPLICATION
# PowerShell Launcher — No Docker Required

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  AI Workforce Commander — BASE PAPER REPLICATION" -ForegroundColor Cyan
Write-Host "  Maghsoudi et al. (2023) — SNA of AI in HRM" -ForegroundColor DarkCyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$backendPath = Join-Path $ScriptDir "backend"
$frontendPath = Join-Path $ScriptDir "frontend"

Write-Host "[1/2] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPath'; python run.py"

Start-Sleep -Seconds 3

Write-Host "[2/2] Starting React Frontend on http://localhost:3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; npm run dev"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Yellow
Write-Host "  Both services launched in separate windows!" -ForegroundColor Yellow
Write-Host "  Backend API:  http://127.0.0.1:8000" -ForegroundColor Gray
Write-Host "  API Docs:     http://127.0.0.1:8000/docs" -ForegroundColor Gray
Write-Host "  Frontend UI:  http://localhost:3000 (or :3001)" -ForegroundColor Gray
Write-Host "========================================================" -ForegroundColor Yellow
