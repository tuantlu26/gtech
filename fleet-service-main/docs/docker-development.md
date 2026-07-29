# Docker Development Environment

This guide explains how to set up and use Docker Compose for development of the Fleet Management Service.

## Prerequisites

- Docker Desktop or Docker Engine (20.10+)
- Docker Compose (2.0+)

## Development Setup

The development environment includes:
- **NestJS Application** with hot reloading
- **PostgreSQL Database** (port 5433)
- **MinIO Object Storage** (API: 9000, Console: 9001)
- **Debug Port** (9229) for remote debugging

### Quick Start

1. **Start the development environment:**
   ```bash
   npm run docker:dev
   ```

2. **View logs:**
   ```bash
   npm run docker:dev:logs
   ```

3. **Stop the environment:**
   ```bash
   npm run docker:dev:down
   ```

4. **Rebuild and restart:**
   ```bash
   npm run docker:dev:rebuild
   ```

### Manual Commands

You can also use Docker Compose directly:

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up --build

# Start in background
docker-compose -f docker-compose.dev.yml up -d --build

# Stop services
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f fleet-management-service
```

## Features

### Hot Reloading

The development setup mounts your source code as a volume, so changes to your TypeScript files will automatically reload the application.

### Debugging

The development container exposes port 9229 for debugging. You can connect your IDE's debugger to `localhost:9229`.

#### VS Code Debug Configuration

Add this to your `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Attach to Docker",
      "type": "node",
      "request": "attach",
      "address": "localhost",
      "port": 9229,
      "localRoot": "${workspaceFolder}",
      "remoteRoot": "/app",
      "protocol": "inspector"
    }
  ]
}
```

### Database Access

- **Host:** localhost
- **Port:** 5433
- **Database:** fleet_management_db
- **Username:** postgres
- **Password:** password

You can connect using any PostgreSQL client or psql:

```bash
psql -h localhost -p 5433 -U postgres -d fleet_management_db
```

### MinIO Access

- **API Endpoint:** http://localhost:9000
- **Console:** http://localhost:9001
- **Access Key:** minioadmin
- **Secret Key:** minioadmin

## Environment Variables

The development environment uses these key variables:

| Variable | Value | Description |
|----------|-------|-------------|
| NODE_ENV | development | Application environment |
| DATABASE_HOST | fleet-postgres | Database service name |
| DATABASE_PORT | 5432 | Internal database port |
| MINIO_ENDPOINT | minio | MinIO service name |
| MINIO_PORT | 9000 | MinIO API port |

## Troubleshooting

### Container Won't Start

1. Check if ports are already in use:
   ```bash
   lsof -i :3001 -i :5433 -i :9000 -i :9001
   ```

2. Clear Docker volumes if needed:
   ```bash
   docker-compose -f docker-compose.dev.yml down -v
   ```

### Application Not Reloading

1. Ensure your file changes are saved
2. Check container logs for errors:
   ```bash
   npm run docker:dev:logs
   ```

### Database Connection Issues

1. Wait for PostgreSQL to be ready (check health status):
   ```bash
   docker-compose -f docker-compose.dev.yml ps
   ```

2. Verify database is accessible:
   ```bash
   docker-compose -f docker-compose.dev.yml exec fleet-postgres pg_isready -U postgres
   ```

### MinIO Issues

1. Check MinIO health:
   ```bash
   curl http://localhost:9000/minio/health/live
   ```

2. Access MinIO console at http://localhost:9001

## Production vs Development

| Aspect | Development | Production |
|--------|-------------|------------|
| File | `docker-compose.dev.yml` | `docker-compose.yml` |
| Dependencies | All (including dev) | Production only |
| Code Mounting | Volume mounted | Copied to image |
| Hot Reload | Enabled | Disabled |
| Debug Port | Exposed (9229) | Not exposed |
| Build | On container start | During image build |

## Tips

1. **Faster Rebuilds:** Use `npm run docker:dev:rebuild` instead of `docker-compose build` to force recreation
2. **Clean Start:** Use `docker-compose -f docker-compose.dev.yml down -v` to remove volumes
3. **Monitor Resources:** Use `docker stats` to monitor container resource usage
4. **Shell Access:** Use `docker-compose -f docker-compose.dev.yml exec fleet-management-service sh` to access container shell