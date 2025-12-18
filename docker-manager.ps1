# Script PowerShell pour gérer Docker Compose

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet('build', 'up', 'down', 'restart', 'logs', 'ps', 'clean')]
    [string]$Action = 'up',
    
    [Parameter(Mandatory=$false)]
    [ValidateSet('prod', 'dev')]
    [string]$Environment = 'prod',
    
    [Parameter(Mandatory=$false)]
    [string]$Service = ''
)

$ErrorActionPreference = "Stop"

# Couleurs
function Write-Success { Write-Host $args -ForegroundColor Green }
function Write-Info { Write-Host $args -ForegroundColor Cyan }
function Write-Warning { Write-Host $args -ForegroundColor Yellow }
function Write-Error { Write-Host $args -ForegroundColor Red }

# Déterminer le fichier docker-compose
$ComposeFile = if ($Environment -eq 'dev') { 'docker-compose.dev.yml' } else { 'docker-compose.yml' }

Write-Info "============================================"
Write-Info "  Cinema Microservices - Docker Manager"
Write-Info "  Environment: $Environment"
Write-Info "  Compose File: $ComposeFile"
Write-Info "============================================"
Write-Host ""

switch ($Action) {
    'build' {
        Write-Info "Building Docker images..."
        if ($Service) {
            Write-Info "Building service: $Service"
            docker-compose -f $ComposeFile build $Service
        } else {
            docker-compose -f $ComposeFile build
        }
        Write-Success "Build completed!"
    }
    
    'up' {
        Write-Info "Starting services..."
        if ($Service) {
            Write-Info "Starting service: $Service"
            docker-compose -f $ComposeFile up -d $Service
        } else {
            docker-compose -f $ComposeFile up -d
        }
        Write-Host ""
        Write-Success "Services started!"
        Write-Host ""
        Write-Info "Waiting for services to be ready..."
        Start-Sleep -Seconds 10
        
        Write-Host ""
        Write-Info "Services status:"
        docker-compose -f $ComposeFile ps
        
        Write-Host ""
        Write-Info "Access URLs:"
        Write-Host "  Entry Point:        http://localhost:3000" -ForegroundColor White
        Write-Host "  API Gateway:        http://localhost:5000" -ForegroundColor White
        Write-Host "  Service Discovery:  http://localhost:4000/services" -ForegroundColor White
        Write-Host "  MongoDB:            mongodb://localhost:27017" -ForegroundColor White
    }
    
    'down' {
        Write-Warning "Stopping and removing services..."
        docker-compose -f $ComposeFile down
        Write-Success "Services stopped and removed!"
    }
    
    'restart' {
        Write-Info "Restarting services..."
        if ($Service) {
            Write-Info "Restarting service: $Service"
            docker-compose -f $ComposeFile restart $Service
        } else {
            docker-compose -f $ComposeFile restart
        }
        Write-Success "Services restarted!"
    }
    
    'logs' {
        Write-Info "Showing logs..."
        if ($Service) {
            docker-compose -f $ComposeFile logs -f $Service
        } else {
            docker-compose -f $ComposeFile logs -f
        }
    }
    
    'ps' {
        Write-Info "Services status:"
        docker-compose -f $ComposeFile ps
    }
    
    'clean' {
        Write-Warning "Cleaning up Docker resources..."
        Write-Warning "This will remove containers, networks, and volumes!"
        $confirmation = Read-Host "Are you sure? (yes/no)"
        if ($confirmation -eq 'yes') {
            docker-compose -f $ComposeFile down -v
            docker system prune -f
            Write-Success "Cleanup completed!"
        } else {
            Write-Info "Cleanup cancelled."
        }
    }
}

Write-Host ""
Write-Info "============================================"
Write-Host ""
