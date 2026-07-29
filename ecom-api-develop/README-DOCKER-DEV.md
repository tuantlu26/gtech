# Comprehensive Docker Development Setup

This unified Docker Compose configuration allows you to run the complete development environment including backend services and frontend applications.

## Architecture Overview

### Backend Services
- **Fleet Service** (Port 3001) - Fleet management and vehicle operations
- **Sieu Booking API** (Port 3000) - Main booking API service

### Frontend Applications
- **G-One CMS** (Port 3002) - Administrative content management system
- **Bus Station CMS** (Port 3003) - Bus station management interface
- **Sieu Booking App** (Port 3004) - Customer booking application

### Shared Infrastructure
- **PostgreSQL** (Port 5432) - Shared database with separate schemas
- **MinIO** (Ports 9000/9001) - File storage service

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- At least 6GB of RAM available
- Ports 3000-3004, 5432, 9000-9001, 9229-9230 available

### Start All Services

   ```bash
# Using the convenience script
./scripts/dev-start.sh

# Using make
make dev-start

# Using docker-compose directly
   docker-compose -f docker-compose.dev.yml up --build
   ```

### Access Applications

**Backend Services:**
- Fleet Service: http://localhost:3001
- Fleet Health Check: http://localhost:3001/api/v1/health
- Sieu Booking API: http://localhost:3000

**Frontend Applications:**
- G-One CMS: http://localhost:3002
- Bus Station CMS: http://localhost:3003
- Sieu Booking App: http://localhost:3004

**Infrastructure:**
- MinIO Console: http://localhost:9001 (minioadmin/minioadmin)
- PostgreSQL: localhost:5432

## Development Workflow

### Hot Reload
- All applications support hot reload during development
- Code changes automatically trigger rebuilds
- No container restarts needed for code changes

### API Integration
Frontend applications are pre-configured with environment variables:
- `VITE_API_URL=http://localhost:3000` - Points to Sieu Booking API
- `VITE_FLEET_API_URL=http://localhost:3001` - Points to Fleet Service

### Database Management

**Connection Details:**
- Host: `localhost`
- Port: `5432`
- Username: `postgres`
- Password: `password`
- Fleet Database: `fleet_management_db`
- Booking Database: `sieu_booking_db`

**Connect via CLI:**
```bash
# Fleet database
psql -h localhost -p 5432 -U postgres -d fleet_management_db

# Booking database
psql -h localhost -p 5432 -U postgres -d sieu_booking_db
```

### Debugging

**Backend Services:**
- Fleet Service Debug: Port 9229
- Sieu Booking API Debug: Port 9230

**VS Code Debug Configuration:**
```json
{
  "name": "Attach to Fleet Service",
  "type": "node",
  "request": "attach",
  "port": 9229,
  "restart": true
}
```

## Available Commands

### Main Commands
```bash
make help                # Show all available commands
make dev-start          # Start all services
make dev-stop           # Stop all services
make dev-logs           # View logs from all services
make dev-status         # Check service status
make dev-restart        # Restart all services
make dev-rebuild        # Rebuild and restart all services
make dev-clean          # Clean up everything (removes data!)
```

### Partial Environment
```bash
make dev-backend-only   # Start only backend + infrastructure
make dev-frontend-only  # Start only frontend (requires backend running)
```

### Service-Specific Commands
```bash
# Container shells
make dev-shell-fleet        # Fleet service shell
make dev-shell-booking      # Booking API shell
make dev-shell-g-one        # G-One CMS shell
make dev-shell-bus-cms      # Bus Station CMS shell
make dev-shell-booking-app  # Booking App shell
make dev-shell-db           # PostgreSQL shell

# Individual service logs
make dev-logs-fleet         # Fleet service logs
make dev-logs-booking       # Booking API logs
make dev-logs-g-one         # G-One CMS logs
make dev-logs-bus-cms       # Bus Station CMS logs
make dev-logs-booking-app   # Booking App logs
make dev-logs-db           # PostgreSQL logs
make dev-logs-minio        # MinIO logs
```

## Technology Stack

### Backend
- **Fleet Service**: NestJS, TypeScript, PostgreSQL, MinIO
- **Sieu Booking API**: NestJS, TypeScript, PostgreSQL

### Frontend
- **G-One CMS**: React 19, TanStack Router, TanStack Query, Vite, Tailwind CSS
- **Bus Station CMS**: React 19, TanStack Router, TanStack Query, Vite, Tailwind CSS
- **Sieu Booking App**: React 19, TanStack Router, TanStack Query, Vite, Tailwind CSS

### Infrastructure
- **Database**: PostgreSQL 15
- **File Storage**: MinIO S3-compatible storage
- **Containerization**: Docker & Docker Compose

## Environment Configuration

### Backend Environment Variables
```yaml
# Fleet Service
DATABASE_NAME: fleet_management_db
JWT_SECRET: your-secret-key
MINIO_BUCKET_NAME: fleet-storage

# Sieu Booking API
DATABASE_NAME: sieu_booking_db
FLEET_SERVICE_URL: http://fleet-service:3001
```

### Frontend Environment Variables
```yaml
# All Frontend Apps
VITE_API_URL: http://localhost:3000
VITE_FLEET_API_URL: http://localhost:3001
```

## Troubleshooting

### Port Conflicts
Modify ports in `docker-compose.dev.yml`:
```yaml
ports:
  - '3002:3002'  # Change left side for external port
```

### Performance Issues
1. **Memory**: Increase Docker memory limit to 8GB+
2. **CPU**: Close unnecessary applications
3. **Storage**: Clean Docker images: `docker system prune -a`

### Build Issues
   ```bash
# Clean rebuild
make dev-clean
make dev-rebuild

# Individual service rebuild
docker-compose -f docker-compose.dev.yml up --build --force-recreate <service-name>
```

### Database Issues
```bash
# Check database status
make dev-logs-db

# Reset databases (WARNING: Deletes all data)
make dev-clean
make dev-start
```

### Network Issues
   ```bash
# Restart networking
docker-compose -f docker-compose.dev.yml down
docker network prune
make dev-start
```

## Production Deployment

This setup is for development only. For production:

1. **Backend Services**: Use individual production Docker Compose files
2. **Frontend Applications**: Build static assets and serve via CDN/Nginx
3. **Database**: Use managed PostgreSQL service
4. **File Storage**: Use cloud storage (AWS S3, Google Cloud Storage)
5. **Security**: Configure proper SSL, secrets management, and access controls

## Development Best Practices

### Code Organization
- Backend: Follow NestJS modular architecture patterns
- Frontend: Use TanStack ecosystem for optimal React development
- Shared: Maintain consistent TypeScript standards across all services

### API Development
- Use OpenAPI/Swagger documentation
- Implement proper error handling and validation
- Follow RESTful API conventions
- Use TypeScript interfaces for API contracts

### Frontend Development
- Utilize TanStack Query for efficient data fetching
- Implement proper error boundaries and loading states
- Follow React best practices (hooks, memoization, component composition)
- Use Tailwind CSS for consistent styling

## Support & Contributing

### Getting Help
- **Backend Issues**: Check individual service documentation
- **Frontend Issues**: Refer to respective app README files
- **Docker Issues**: Review Docker Compose logs and service health checks
- **Integration Issues**: Verify environment variables and service dependencies

### Contributing
1. Follow established code style and conventions
2. Write tests for new features
3. Update documentation for changes
4. Test full integration before submitting PRs

---

**Note**: This unified development environment provides a complete ecosystem for full-stack development. All services are configured to work together seamlessly with proper networking, shared databases, and cross-service communication.