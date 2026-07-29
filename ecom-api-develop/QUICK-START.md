# Quick Start Guide - Unified Development Environment

## 🚀 Start Everything in 30 Seconds

```bash
cd sieu-booking-api
./scripts/dev-start.sh
```

## 🌐 Access Your Applications

| Service | URL | Purpose |
|---------|-----|---------|
| **G-One CMS** | http://localhost:3002 | Admin CMS |
| **Bus Station CMS** | http://localhost:3003 | Bus Management |
| **Sieu Booking App** | http://localhost:3004 | Customer App |
| **Sieu Booking API** | http://localhost:3000 | Main API |
| **Fleet Service** | http://localhost:3001 | Fleet API |
| **MinIO Console** | http://localhost:9001 | File Storage |

## 🛠️ Essential Commands

```bash
# Start all services
make dev-start

# View logs
make dev-logs

# Stop everything
make dev-stop

# Clean restart
make dev-clean && make dev-start
```

## 🔧 Individual Service Logs

```bash
make dev-logs-g-one          # G-One CMS
make dev-logs-bus-cms        # Bus Station CMS
make dev-logs-booking-app    # Booking App
make dev-logs-booking        # Booking API
make dev-logs-fleet          # Fleet Service
```

## 🐛 Common Issues

**Port conflicts?**
```bash
# Check what's using ports
lsof -i :3000-3004

# Kill process on specific port
kill -9 $(lsof -ti:3000)
```

**Services not starting?**
```bash
# Check Docker status
docker info

# Clean everything and restart
make dev-clean
make dev-start
```

**Database issues?**
```bash
# Check database logs
make dev-logs-db

# Connect to database
make dev-shell-db
```

## 💡 Pro Tips

- All frontend apps auto-reload on code changes
- Backend APIs support hot reload
- Database data persists between restarts
- Use `make dev-backend-only` to start just APIs
- Use `make dev-frontend-only` to start just frontend apps

## 📝 Environment Variables

Frontend apps are pre-configured with:
- `VITE_API_URL=http://localhost:3000`
- `VITE_FLEET_API_URL=http://localhost:3001`

## 🎯 What's Running?

- **5 Applications** (3 frontend + 2 backend)
- **PostgreSQL** (with 2 databases)
- **MinIO** (file storage)
- **Hot reload** for all services
- **Debug ports** for backend services

---

**Need more details?** Check `README-DOCKER-DEV.md` for comprehensive documentation.