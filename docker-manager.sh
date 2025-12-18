#!/bin/bash

# Script Bash pour gérer Docker Compose (Linux/Mac)

set -e

# Couleurs
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Fonctions
success() { echo -e "${GREEN}$1${NC}"; }
info() { echo -e "${CYAN}$1${NC}"; }
warning() { echo -e "${YELLOW}$1${NC}"; }
error() { echo -e "${RED}$1${NC}"; }

# Paramètres
ACTION=${1:-up}
ENVIRONMENT=${2:-prod}
SERVICE=${3:-}

# Déterminer le fichier docker-compose
if [ "$ENVIRONMENT" = "dev" ]; then
    COMPOSE_FILE="docker-compose.dev.yml"
else
    COMPOSE_FILE="docker-compose.yml"
fi

info "============================================"
info "  Cinema Microservices - Docker Manager"
info "  Environment: $ENVIRONMENT"
info "  Compose File: $COMPOSE_FILE"
info "============================================"
echo ""

case $ACTION in
    build)
        info "Building Docker images..."
        if [ -n "$SERVICE" ]; then
            info "Building service: $SERVICE"
            docker-compose -f $COMPOSE_FILE build $SERVICE
        else
            docker-compose -f $COMPOSE_FILE build
        fi
        success "Build completed!"
        ;;
    
    up)
        info "Starting services..."
        if [ -n "$SERVICE" ]; then
            info "Starting service: $SERVICE"
            docker-compose -f $COMPOSE_FILE up -d $SERVICE
        else
            docker-compose -f $COMPOSE_FILE up -d
        fi
        echo ""
        success "Services started!"
        echo ""
        info "Waiting for services to be ready..."
        sleep 10
        
        echo ""
        info "Services status:"
        docker-compose -f $COMPOSE_FILE ps
        
        echo ""
        info "Access URLs:"
        echo "  Entry Point:        http://localhost:3000"
        echo "  API Gateway:        http://localhost:5000"
        echo "  Service Discovery:  http://localhost:4000/services"
        echo "  MongoDB:            mongodb://localhost:27017"
        ;;
    
    down)
        warning "Stopping and removing services..."
        docker-compose -f $COMPOSE_FILE down
        success "Services stopped and removed!"
        ;;
    
    restart)
        info "Restarting services..."
        if [ -n "$SERVICE" ]; then
            info "Restarting service: $SERVICE"
            docker-compose -f $COMPOSE_FILE restart $SERVICE
        else
            docker-compose -f $COMPOSE_FILE restart
        fi
        success "Services restarted!"
        ;;
    
    logs)
        info "Showing logs..."
        if [ -n "$SERVICE" ]; then
            docker-compose -f $COMPOSE_FILE logs -f $SERVICE
        else
            docker-compose -f $COMPOSE_FILE logs -f
        fi
        ;;
    
    ps)
        info "Services status:"
        docker-compose -f $COMPOSE_FILE ps
        ;;
    
    clean)
        warning "Cleaning up Docker resources..."
        warning "This will remove containers, networks, and volumes!"
        read -p "Are you sure? (yes/no): " confirmation
        if [ "$confirmation" = "yes" ]; then
            docker-compose -f $COMPOSE_FILE down -v
            docker system prune -f
            success "Cleanup completed!"
        else
            info "Cleanup cancelled."
        fi
        ;;
    
    *)
        error "Unknown action: $ACTION"
        echo ""
        info "Usage: $0 [action] [environment] [service]"
        echo ""
        echo "Actions:"
        echo "  build    - Build Docker images"
        echo "  up       - Start services (default)"
        echo "  down     - Stop and remove services"
        echo "  restart  - Restart services"
        echo "  logs     - Show logs"
        echo "  ps       - Show services status"
        echo "  clean    - Clean up Docker resources"
        echo ""
        echo "Environment:"
        echo "  prod     - Production (default)"
        echo "  dev      - Development"
        echo ""
        echo "Examples:"
        echo "  $0 up prod"
        echo "  $0 build dev"
        echo "  $0 logs prod service-users"
        echo "  $0 restart dev gateway"
        exit 1
        ;;
esac

echo ""
info "============================================"
echo ""
