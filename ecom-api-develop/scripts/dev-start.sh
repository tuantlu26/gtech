#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Full Development Environment${NC}"
echo -e "${BLUE}   Fleet Service + Sieu Booking API + Frontend Applications${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

# Check if ports are available
echo -e "${YELLOW}📋 Checking if required ports are available...${NC}"

ports=(3000 3001 3002 3003 3004 5432 9000 9001 9229 9230)
for port in "${ports[@]}"; do
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo -e "${RED}❌ Port $port is already in use${NC}"
        echo -e "${YELLOW}💡 You can modify the port in docker-compose.dev.yml${NC}"
        exit 1
    fi
done

echo -e "${GREEN}✅ All ports are available${NC}"

# Build and start services
echo -e "${YELLOW}🔨 Building and starting services...${NC}"

if docker-compose -f docker-compose.dev.yml up --build -d; then
    echo -e "${GREEN}✅ All services started successfully!${NC}"
    echo ""
    echo -e "${BLUE}🏗️  Backend Services:${NC}"
    echo -e "Fleet Service:       http://localhost:3001"
    echo -e "Fleet Health:        http://localhost:3001/api/v1/health"
    echo -e "Sieu Booking API:    http://localhost:3000"
    echo ""
    echo -e "${BLUE}🎨 Frontend Applications:${NC}"
    echo -e "G-One CMS:           http://localhost:3002"
    echo -e "Bus Station CMS:     http://localhost:3003"
    echo -e "Sieu Booking App:    http://localhost:3004"
    echo ""
    echo -e "${BLUE}🗄️  Infrastructure:${NC}"
    echo -e "PostgreSQL:          localhost:5432"
    echo -e "MinIO Console:       http://localhost:9001 (minioadmin/minioadmin)"
    echo -e "MinIO API:           http://localhost:9000"
    echo ""
    echo -e "${YELLOW}🔧 Debug Ports:${NC}"
    echo -e "Fleet Service:       9229"
    echo -e "Sieu Booking API:    9230"
    echo ""
    echo -e "${BLUE}📝 Useful Commands:${NC}"
    echo -e "View logs:           docker-compose -f docker-compose.dev.yml logs -f"
    echo -e "Stop services:       docker-compose -f docker-compose.dev.yml down"
    echo -e "Restart services:    docker-compose -f docker-compose.dev.yml restart"
    echo -e "View specific logs:  docker-compose -f docker-compose.dev.yml logs -f <service-name>"
    echo ""
    echo -e "${GREEN}🎉 Full development environment is ready!${NC}"
    echo -e "${YELLOW}💡 All frontend apps are configured to connect to the backend APIs${NC}"
else
    echo -e "${RED}❌ Failed to start services${NC}"
    exit 1
fi