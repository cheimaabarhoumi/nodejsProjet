@echo off
REM Install dependencies for all services

echo Installing dependencies for all services...
echo.

setlocal enabledelayedexpansion

set "services=service-discovery getway entrypoint gestionFilm gestionHoraire gestionReservation gestionReviews gestionSalles user"

for %%S in (%services%) do (
    echo.
    echo ========================================
    echo Installing dependencies for %%S
    echo ========================================
    cd "%%S"
    if exist package.json (
        call npm install
    ) else (
        echo No package.json found in %%S
    )
    cd ..
)

echo.
echo ========================================
echo All dependencies installed!
echo ========================================
pause
