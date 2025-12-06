# Microservices Startup Script for PowerShell

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Cinema Management Microservices" -ForegroundColor Cyan
Write-Host "Starting All Services..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

$env:NODE_ENV = "development"

# Function to start a service in a new PowerShell window
function Start-Service {
    param (
        [string]$ServiceName,
        [string]$ServicePath,
        [int]$Port,
        [int]$ServiceNumber,
        [int]$TotalServices
    )
    
    Write-Host "[$ServiceNumber/$TotalServices] Starting $ServiceName (Port $Port)..." -ForegroundColor Yellow
    
    $command = "cd '$ServicePath'; npm install 2>&1 | Out-Null; Write-Host '$ServiceName started on port $Port' -ForegroundColor Green; npm start"
    
    Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $command
    Start-Sleep -Seconds 2
}

# Get the root directory
$rootDir = Get-Location

# Start Service Discovery
Start-Service -ServiceName "Service Discovery" -ServicePath "$rootDir\service-discovery" -Port 4000 -ServiceNumber 1 -TotalServices 9
Start-Sleep -Seconds 3

# Start API Gateway
Start-Service -ServiceName "API Gateway" -ServicePath "$rootDir\getway" -Port 5000 -ServiceNumber 2 -TotalServices 9
Start-Sleep -Seconds 3

# Start Entry Point
Start-Service -ServiceName "Entry Point" -ServicePath "$rootDir\entrypoint" -Port 3000 -ServiceNumber 3 -TotalServices 9
Start-Sleep -Seconds 3

# Start Microservices
Start-Service -ServiceName "Film Service" -ServicePath "$rootDir\gestionFilm" -Port 3001 -ServiceNumber 4 -TotalServices 9
Start-Service -ServiceName "Horaire Service" -ServicePath "$rootDir\gestionHoraire" -Port 3002 -ServiceNumber 5 -TotalServices 9
Start-Service -ServiceName "Reservation Service" -ServicePath "$rootDir\gestionReservation" -Port 3003 -ServiceNumber 6 -TotalServices 9
Start-Service -ServiceName "Reviews Service" -ServicePath "$rootDir\gestionReviews" -Port 3004 -ServiceNumber 7 -TotalServices 9
Start-Service -ServiceName "Salles Service" -ServicePath "$rootDir\gestionSalles" -Port 3005 -ServiceNumber 8 -TotalServices 9
Start-Service -ServiceName "Users Service" -ServicePath "$rootDir\user" -Port 3006 -ServiceNumber 9 -TotalServices 9

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "All services started!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Service Discovery: http://localhost:4000" -ForegroundColor Cyan
Write-Host "API Gateway:       http://localhost:5000" -ForegroundColor Cyan
Write-Host "Entry Point:       http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services:" -ForegroundColor Yellow
Write-Host "  - Films:        http://localhost:3001" 
Write-Host "  - Horaires:     http://localhost:3002"
Write-Host "  - Reservations: http://localhost:3003"
Write-Host "  - Reviews:      http://localhost:3004"
Write-Host "  - Salles:       http://localhost:3005"
Write-Host "  - Users:        http://localhost:3006"
Write-Host ""
Write-Host "Check service status at: http://localhost:4000/services" -ForegroundColor Cyan
Write-Host ""

# Keep the main window open
Read-Host "Press Enter to exit"
