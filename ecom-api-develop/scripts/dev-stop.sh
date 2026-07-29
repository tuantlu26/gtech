#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🛑 Stopping Fleet Service + Sieu Booking API Development Environment${NC}"

if docker-compose -f docker-compose.dev.yml down; then
    echo -e "${GREEN}✅ Services stopped successfully!${NC}"
else
    echo -e "${RED}❌ Failed to stop services${NC}"
    exit 1
fi