@echo off
REM Microservices Startup Script for Windows

echo.
echo =========================================
echo Cinema Management Microservices
echo Starting All Services...
echo =========================================
echo.

REM Set environment
set NODE_ENV=development

REM Start Service Discovery
echo [1/9] Starting Service Discovery (Port 4000)...
cd service-discovery
if not exist node_modules (npm install > nul 2>&1)
start "Service Discovery" npm start

timeout /t 3 > nul

REM Start Gateway
cd ..\getway
echo [2/9] Starting API Gateway (Port 5000)...
if not exist node_modules (npm install > nul 2>&1)
start "API Gateway" npm start

timeout /t 3 > nul

REM Start Entry Point
cd ..\entrypoint
echo [3/9] Starting Entry Point (Port 3000)...
if not exist node_modules (npm install > nul 2>&1)
start "Entry Point" npm start

timeout /t 3 > nul

REM Start Microservices
cd ..\gestionFilm
echo [4/9] Starting Film Service (Port 3001)...
if not exist node_modules (npm install > nul 2>&1)
start "Film Service" npm start

timeout /t 2 > nul

cd ..\gestionHoraire
echo [5/9] Starting Horaire Service (Port 3002)...
if not exist node_modules (npm install > nul 2>&1)
start "Horaire Service" npm start

timeout /t 2 > nul

cd ..\gestionReservation
echo [6/9] Starting Reservation Service (Port 3003)...
if not exist node_modules (npm install > nul 2>&1)
start "Reservation Service" npm start

timeout /t 2 > nul

cd ..\gestionReviews
echo [7/9] Starting Reviews Service (Port 3004)...
if not exist node_modules (npm install > nul 2>&1)
start "Reviews Service" npm start

timeout /t 2 > nul

cd ..\gestionSalles
echo [8/9] Starting Salles Service (Port 3005)...
if not exist node_modules (npm install > nul 2>&1)
start "Salles Service" npm start

timeout /t 2 > nul

cd ..\user
echo [9/9] Starting Users Service (Port 3006)...
if not exist node_modules (npm install > nul 2>&1)
start "Users Service" npm start

timeout /t 2 > nul

echo.
echo =========================================
echo All services started!
echo =========================================
echo.
echo Service Discovery: http://localhost:4000
echo API Gateway:       http://localhost:5000
echo Entry Point:       http://localhost:3000
echo.
echo Services:
echo   - Films:        http://localhost:3001
echo   - Horaires:     http://localhost:3002
echo   - Reservations: http://localhost:3003
echo   - Reviews:      http://localhost:3004
echo   - Salles:       http://localhost:3005
echo   - Users:        http://localhost:3006
echo.
echo Check service status at: http://localhost:4000/services
echo.
pause
