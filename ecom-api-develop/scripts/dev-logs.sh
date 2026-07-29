#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 Viewing Development Environment Logs${NC}"

# Check if a specific service is requested
if [ $# -eq 1 ]; then
    SERVICE=$1
    echo -e "${YELLOW}📝 Showing logs for: $SERVICE${NC}"
    docker-compose -f docker-compose.dev.yml logs -f $SERVICE
else
    echo -e "${YELLOW}📝 Showing logs for all services${NC}"
    echo -e "${BLUE}💡 Tip: Use './scripts/dev-logs.sh <service-name>' to view specific service logs${NC}"
    echo -e "   Backend services: fleet-service, sieu-booking-api"
    echo -e "   Frontend services: g-one-cms, bus-station-cms, sieu-booking-app"
    echo -e "   Infrastructure: postgres, minio"
    echo ""
    docker-compose -f docker-compose.dev.yml logs -f
fi