# Comprehensive Development Environment
# Fleet Service + Sieu Booking API + Frontend Applications
.PHONY: help dev-start dev-stop dev-logs dev-restart dev-rebuild dev-clean

help: ## Show this help message
	@echo "Comprehensive Development Environment Commands"
	@echo "=============================================="
	@echo "Backend: Fleet Service + Sieu Booking API"
	@echo "Frontend: G-One CMS + Bus Station CMS + Sieu Booking App + Ticket Offline"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-25s\033[0m %s\n", $$1, $$2}'

dev-start: ## Start the full development environment (all services)
	@./scripts/dev-start.sh

dev-stop: ## Stop the development environment
	@./scripts/dev-stop.sh

dev-logs: ## View logs from all services
	@./scripts/dev-logs.sh

dev-restart: ## Restart the development environment
	@echo "🔄 Restarting development environment..."
	@docker-compose -f docker-compose.dev.yml restart

dev-rebuild: ## Rebuild and restart the development environment
	@echo "🔨 Rebuilding development environment..."
	@docker-compose -f docker-compose.dev.yml down
	@docker-compose -f docker-compose.dev.yml up --build -d

dev-clean: ## Stop and remove all containers, networks, and volumes
	@echo "🧹 Cleaning up development environment..."
	@echo "⚠️  This will remove all data!"
	@read -p "Are you sure? (y/N): " confirm && [ "$$confirm" = "y" ] || exit 1
	@docker-compose -f docker-compose.dev.yml down -v
	@docker system prune -f

dev-status: ## Show status of development services
	@echo "📊 Development Environment Status"
	@echo "================================"
	@docker-compose -f docker-compose.dev.yml ps

# Backend Service Shells
dev-shell-fleet: ## Open shell in fleet-service container
	@docker-compose -f docker-compose.dev.yml exec fleet-service sh

dev-shell-booking: ## Open shell in sieu-booking-api container
	@docker-compose -f docker-compose.dev.yml exec sieu-booking-api sh

# Frontend Service Shells
dev-shell-g-one: ## Open shell in g-one-cms container
	@docker-compose -f docker-compose.dev.yml exec g-one-cms sh

dev-shell-bus-cms: ## Open shell in bus-station-cms container
	@docker-compose -f docker-compose.dev.yml exec bus-station-cms sh

dev-shell-booking-app: ## Open shell in sieu-booking-app container
	@docker-compose -f docker-compose.dev.yml exec sieu-booking-app sh

dev-shell-ticket-offline: ## Open shell in ticket-offline container
	@docker-compose -f docker-compose.dev.yml exec ticket-offline sh

# Infrastructure Shells
dev-shell-db: ## Open PostgreSQL shell
	@docker-compose -f docker-compose.dev.yml exec postgres psql -U postgres

# Individual Service Logs
dev-logs-fleet: ## View logs from fleet-service only
	@./scripts/dev-logs.sh fleet-service

dev-logs-booking: ## View logs from sieu-booking-api only
	@./scripts/dev-logs.sh sieu-booking-api

dev-logs-g-one: ## View logs from g-one-cms only
	@./scripts/dev-logs.sh g-one-cms

dev-logs-bus-cms: ## View logs from bus-station-cms only
	@./scripts/dev-logs.sh bus-station-cms

dev-logs-booking-app: ## View logs from sieu-booking-app only
	@./scripts/dev-logs.sh sieu-booking-app

dev-logs-ticket-offline: ## View logs from ticket-offline only
	@./scripts/dev-logs.sh ticket-offline

dev-logs-db: ## View logs from PostgreSQL only
	@./scripts/dev-logs.sh postgres

dev-logs-minio: ## View logs from MinIO only
	@./scripts/dev-logs.sh minio

# Partial Environment Commands
dev-backend-only: ## Start only backend services (Fleet + API + DB + MinIO)
	@echo "🏗️ Starting backend services only..."
	@docker-compose -f docker-compose.dev.yml up --build -d fleet-service sieu-booking-api postgres minio

dev-frontend-only: ## Start only frontend services (requires backend to be running)
	@echo "🎨 Starting frontend services only..."
	@docker-compose -f docker-compose.dev.yml up --build -d g-one-cms bus-station-cms sieu-booking-app ticket-offline

dev-ticket-offline-only: ## Start only ticket-offline service (requires backend to be running)
	@echo "🎫 Starting ticket-offline service only..."
	@docker-compose -f docker-compose.dev.yml up --build -d ticket-offline