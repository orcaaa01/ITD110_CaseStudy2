# Start both frontend and backend servers for development
# Usage: .\dev-start.ps1

Write-Host ""
Write-Host "========================================"
Write-Host "  Verdant Development Environment"
Write-Host "========================================"
Write-Host ""
Write-Host "Starting both frontend and backend servers..."
Write-Host ""

# Start backend in new window
Write-Host "Starting Backend API (port 5000)..."
Start-Process -FilePath "powershell.exe" -ArgumentList @"
cd '$PSScriptRoot\backend'
npm start
"@

# Wait for backend to start
Start-Sleep -Seconds 2

# Start frontend in new window
Write-Host "Starting Frontend Server (port 3000)..."
Start-Process -FilePath "powershell.exe" -ArgumentList @"
cd '$PSScriptRoot\frontend'
npm start
"@

Write-Host ""
Write-Host "========================================"
Write-Host "  Servers Starting..."
Write-Host "========================================"
Write-Host ""
Write-Host "✓ Frontend: http://localhost:3000"
Write-Host "✓ Backend API: http://localhost:5000/api"
Write-Host ""
Write-Host "Press Ctrl+C in either terminal to stop that server"
Write-Host ""
