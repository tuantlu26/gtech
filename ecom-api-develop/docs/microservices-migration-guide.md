# Microservices Migration Guide

## Overview

This document outlines the plan to migrate from the current monolith **sieu-booking-api** architecture to a microservices architecture consisting of two main services:

1. **Fleet Management Service** - Manages fleets, buses, tickets, and schedules for bus station employees
2. **E-commerce Service** - Handles customer-facing operations including booking, ordering, payments, and food court management

## Current Architecture Analysis

### Current Modules
- **Auth Module** - User authentication and authorization
- **Fleet Module** - Fleet management
- **Bus Module** - Bus information and management
- **Bus Schedule Module** - Bus scheduling
- **Bus Dropoff Module** - Dropoff point management
- **Places Module** - Location data
- **Order Module** - Order and ticket management
- **Food Court Module** - Food court operations
- **Shared Module** - Common utilities and services

### Current Database Entities
- Users, OTP requests (Auth)
- Fleet, Bus, BusSchedule, BusDropOff (Fleet Management)
- Place (Location data)
- Order, Ticket (Ticketing)
- FoodCourtTable, FoodCategory, Merchant, FoodItem, FoodOrder, MerchantOrder, OrderItem, OrderStatusHistory (Food Court)

## Target Microservices Architecture

### Service 1: Fleet Management Service (Multi-Location Deployment)
**Purpose**: Internal operations for bus station employees to manage fleet, bus, and schedule data at each station location.

**Deployment Strategy**:
- **Location 1**: Bến xe Yên Sở (On-premise deployment)
- **Location 2**: Bến xe Hưng Yên (On-premise deployment)
- Each location has its own database and service instance
- **No cross-station data synchronization required** - stations operate independently

**Responsibilities**:
- Fleet management (CRUD operations) per location
- Bus management (CRUD operations) per location
- Bus schedule management per location
- Dropoff point management
- Location-specific place/location management
- Bus station employee authentication (per location)
- Ticket inventory management per location
- Route planning and optimization
- Internal reporting and analytics per location

**Database Entities** (per location):
- Fleet
- Bus
- BusSchedule
- BusDropOff
- Place
- User (bus station employees only)
- BusStationEmployee (new entity)
- TicketInventory (new entity)
- StationLocation (new entity for station identification)

### Service 2: E-commerce Service
**Purpose**: Customer-facing service for booking tickets, ordering food, and managing purchases.

**Responsibilities**:
- Customer authentication and registration
- Ticket search and booking
- Order management
- Payment processing
- Food court operations
- Customer support
- Notifications and communications
- Customer analytics

**Database Entities**:
- User (customers only)
- Order
- Ticket
- Payment (new entity)
- FoodCourtTable
- FoodCategory
- Merchant
- FoodItem
- FoodOrder
- MerchantOrder
- OrderItem
- OrderStatusHistory
- CustomerNotification (new entity)

## Migration Strategy

### Phase 1: Database Separation and Service Setup (Week 1-2)

#### 1.1 Create New Project Structure

**Multi-Location Fleet Management Service**:
```
fleet-management-service/
├── src/
│   ├── auth/                    # Employee authentication
│   ├── fleet/                   # Fleet management
│   ├── bus/                     # Bus management
│   ├── bus-schedule/            # Schedule management
│   ├── bus-dropoff/             # Dropoff management
│   ├── places/                  # Location management
│   ├── inventory/               # Ticket inventory (new)
│   ├── employees/               # Employee management (new)
│   ├── station/                 # Station location management (new)
│   ├── shared/                  # Common utilities
│   └── config/                  # Configuration
├── database/
│   └── migrations/
├── deployment/
│   ├── yen-so/                  # Yên Sở deployment config
│   └── hung-yen/                # Hưng Yên deployment config
├── docs/
├── package.json
└── README.md

# Deployment Structure per Location
deployment/
├── yen-so/
│   ├── docker-compose.yml
│   ├── .env.yen-so
│   ├── nginx.conf
│   └── database/
│       └── init/
└── hung-yen/
    ├── docker-compose.yml
    ├── .env.hung-yen
    ├── nginx.conf
    └── database/
        └── init/

ecommerce-service/
├── src/
│   ├── auth/                    # Customer authentication
│   ├── booking/                 # Ticket booking (new)
│   ├── order/                   # Order management
│   ├── payment/                 # Payment processing (new)
│   ├── food-court/              # Food court operations
│   ├── customer/                # Customer management (new)
│   ├── notifications/           # Customer notifications (new)
│   ├── shared/                  # Common utilities
│   └── config/                  # Configuration
├── database/
│   └── migrations/
├── docs/
├── package.json
└── README.md
```

#### 1.2 Multi-Location Database Strategy

**On-Premise Database per Location**:
- **Yên Sở Station**: `fleet_management_yen_so_db` (PostgreSQL on-premise)
- **Hưng Yên Station**: `fleet_management_hung_yen_db` (PostgreSQL on-premise)
- **Central Cloud**: `ecommerce_db` (PostgreSQL cloud-hosted)

**Data Isolation Strategy**:
- Each station manages its own fleet, buses, schedules, and inventory independently
- Employee data is location-specific and isolated
- No data sharing between stations required
- E-commerce service aggregates data from both stations for customer-facing operations

#### 1.3 Station Data Independence

**Station-Isolated Data**:
- Fleet and Bus entities (completely local to each station)
- Employee authentication data (per station)
- Local inventory and seat availability
- Station-specific places and dropoff points
- All schedules and routes (managed locally)
- Local business rules and pricing

**Station Entity Implementation**:
```typescript
// Simple station identification entity
@Entity('station_locations')
export class StationLocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  station_code: string; // 'YEN_SO', 'HUNG_YEN'

  @Column()
  station_name: string;

  @Column()
  address: string;

  @Column({ type: 'json' })
  coordinates: { lat: number; lng: number };

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;
}
```

### Phase 2: Service Communication Setup (Week 2-3)

#### 2.1 Simplified Communication Patterns

**Station-to-Cloud Communication Only (Fleet → E-commerce)**:
- Station provides schedule data and availability to E-commerce service
- Real-time inventory updates from station to cloud
- Booking confirmations from cloud to station
- Customer-facing route information aggregation

**No Inter-Station Communication Required**:
- Each station operates completely independently
- No need for cross-station synchronization
- Simplified architecture with only cloud communication

**Communication Architecture**:
```typescript
// Simplified station-to-cloud communication
@Injectable()
export class CloudSyncService {
  constructor(
    @Inject('STATION_CONFIG') private stationConfig: StationConfig,
    private httpService: HttpService,
    private messageQueue: MessageQueueService
  ) {}

  async publishScheduleToEcommerce(schedule: BusSchedule) {
    const ecommerceApiUrl = process.env.API_GATEWAY_URL;

    try {
      await this.httpService.post(`${ecommerceApiUrl}/api/internal/schedules`, {
        schedule: schedule,
        stationCode: this.stationConfig.stationCode
      }).toPromise();
    } catch (error) {
      // Fallback to message queue
      await this.messageQueue.publish('station.schedule.update', {
        schedule,
        stationCode: this.stationConfig.stationCode
      });
    }
  }
}
```

#### 2.2 Simplified API Gateway Setup

**Station-Independent API Gateway**:
- Routes fleet management requests to appropriate station
- Aggregates schedule data from both stations for customer booking
- No cross-station coordination required
- Simple failover using cached data when station is offline

**Gateway Configuration**:
```yaml
# Simplified API Gateway Routes
routes:
  # Station-specific fleet management (direct routing)
  - path: /api/fleet/yen-so/*
    service: fleet-management-yen-so
    auth_required: true
    auth_type: employee

  - path: /api/fleet/hung-yen/*
    service: fleet-management-hung-yen
    auth_required: true
    auth_type: employee

  # Customer booking (data aggregation only)
  - path: /api/booking/search
    strategy: aggregate
    services:
      - fleet-management-yen-so
      - fleet-management-hung-yen
    fallback: cached_data
    timeout: 5000ms
    merge_results: true

  # Internal station-to-cloud communication
  - path: /api/internal/*
    service: ecommerce-service
    auth_required: true
    auth_type: internal
```

**Technology Stack**:
- **API Gateway**: Kong or NGINX with simple routing and data aggregation
- **Message Queue**: Redis Pub/Sub for station-to-cloud communication
- **Service Discovery**: Consul with health checks for station availability
- **Secure Connection**: HTTPS/TLS for station-to-cloud communication (no VPN required)

### Phase 3: Authentication and Authorization (Week 3-4)

#### 3.1 Separate User Management

**Fleet Management Service**:
```typescript
// Employee entity
@Entity('bus_station_employees')
export class BusStationEmployee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  employee_id: string;

  @Column()
  full_name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password_hash: string;

  @Column({
    type: 'enum',
    enum: EmployeeRole,
    default: EmployeeRole.OPERATOR
  })
  role: EmployeeRole; // ADMIN, MANAGER, OPERATOR

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

export enum EmployeeRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator'
}
```

**E-commerce Service**:
- Keep existing User entity for customers
- Implement customer-specific features (preferences, booking history, etc.)

#### 3.2 JWT Token Strategy

**Separate JWT Secrets**:
- Each service has its own JWT secret
- Tokens are service-specific
- API Gateway validates tokens and routes accordingly

### Phase 4: Data Migration and Synchronization (Week 4-5)

#### 4.1 Data Migration Scripts

Create migration scripts to:
1. Extract fleet-related data to Fleet Management DB
2. Extract customer and order data to E-commerce DB
3. Handle shared data (places, schedules) appropriately

#### 4.2 Real-time Data Synchronization

**Critical Data that needs sync**:
- Bus schedules (Fleet → E-commerce)
- Seat availability (bidirectional)
- Pricing information (Fleet → E-commerce)

**Implementation**:
```typescript
// Fleet Management Service - Schedule update event
@Injectable()
export class ScheduleEventService {
  constructor(private messageQueue: MessageQueueService) {}

  async publishScheduleUpdate(schedule: BusSchedule) {
    await this.messageQueue.publish('schedule.updated', {
      scheduleId: schedule.id,
      departure_time: schedule.departure_time,
      arrival_time: schedule.arrival_time,
      price: schedule.price,
      available_seats: schedule.available_seats
    });
  }
}

// E-commerce Service - Schedule event consumer
@Injectable()
export class ScheduleConsumerService {
  @MessagePattern('schedule.updated')
  async handleScheduleUpdate(data: ScheduleUpdateEvent) {
    // Update local cache or read-replica
    await this.scheduleCache.update(data.scheduleId, data);
  }
}
```

### Phase 5: API Design and Implementation (Week 5-7)

#### 5.1 Fleet Management Service APIs

**Base URL**: `https://api.sieubook.com/fleet`

**Authentication Endpoints**:
- `POST /auth/login` - Employee login
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - Employee logout

**Fleet Management**:
- `GET /fleets` - List all fleets
- `POST /fleets` - Create new fleet
- `PUT /fleets/:id` - Update fleet
- `DELETE /fleets/:id` - Delete fleet

**Bus Management**:
- `GET /buses` - List buses with filters
- `POST /buses` - Add new bus
- `PUT /buses/:id` - Update bus details
- `DELETE /buses/:id` - Remove bus
- `POST /buses/:id/upload-image` - Upload bus image

**Schedule Management**:
- `GET /schedules` - List schedules
- `POST /schedules` - Create schedule
- `PUT /schedules/:id` - Update schedule
- `DELETE /schedules/:id` - Delete schedule
- `GET /schedules/:id/availability` - Check seat availability

**Inventory Management**:
- `GET /inventory/tickets` - Ticket inventory overview
- `PUT /inventory/tickets/:scheduleId` - Update ticket allocation
- `GET /inventory/reports` - Inventory reports

#### 5.2 E-commerce Service APIs

**Base URL**: `https://api.sieubook.com/booking`

**Customer Authentication**:
- `POST /auth/register` - Customer registration
- `POST /auth/login` - Customer login
- `POST /auth/verify-otp` - OTP verification
- `POST /auth/forgot-password` - Password reset

**Booking**:
- `GET /search` - Search available buses
- `GET /routes` - Get available routes
- `GET /schedules/:id/seats` - Get seat map
- `POST /bookings` - Create booking
- `GET /bookings/:id` - Get booking details
- `PUT /bookings/:id/cancel` - Cancel booking

**Orders and Payments**:
- `POST /orders` - Create order
- `GET /orders/:id` - Get order details
- `POST /payments` - Process payment
- `GET /payments/:id/status` - Payment status

**Food Court**:
- `GET /food-court/menu` - Get menu by QR code
- `POST /food-court/orders` - Place food order
- `GET /food-court/orders/:id` - Get food order status

#### 5.3 API Gateway Configuration

```yaml
# API Gateway Routes Configuration
routes:
  # Fleet Management Service
  - path: /api/fleet/*
    service: fleet-management-service
    auth_required: true
    auth_type: employee

  # E-commerce Service
  - path: /api/booking/*
    service: ecommerce-service
    auth_required: true
    auth_type: customer

  - path: /api/food-court/*
    service: ecommerce-service
    auth_required: false # QR code access

  # Public endpoints
  - path: /api/public/*
    service: ecommerce-service
    auth_required: false
```

### Phase 6: Inter-Service Communication (Week 7-8)

#### 6.1 Service Discovery

**Setup Service Registry**:
```typescript
// Service registration
@Injectable()
export class ServiceRegistryService {
  async registerService(serviceName: string, serviceUrl: string) {
    await this.consul.register({
      name: serviceName,
      address: serviceUrl,
      port: process.env.PORT,
      check: {
        http: `${serviceUrl}/health`,
        interval: '30s'
      }
    });
  }
}
```

#### 6.2 Circuit Breaker Pattern

```typescript
@Injectable()
export class FleetServiceClient {
  private circuitBreaker = new CircuitBreaker(this.makeRequest.bind(this), {
    timeout: 5000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000
  });

  async getAvailableSeats(scheduleId: string): Promise<number> {
    try {
      return await this.circuitBreaker.fire('GET', `/schedules/${scheduleId}/availability`);
    } catch (error) {
      // Fallback to cached data
      return this.cacheService.getAvailableSeats(scheduleId);
    }
  }
}
```

### Phase 7: Deployment and Infrastructure (Week 8-9)

#### 7.1 Containerization

**Fleet Management Service Dockerfile**:
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/
COPY database/ ./database/

EXPOSE 3001

CMD ["npm", "run", "start:prod"]
```

#### 7.2 Multi-Location Docker Compose Setup

**Yên Sở Station - docker-compose.yen-so.yml**:
```yaml
version: '3.8'

services:
  fleet-management-yen-so:
    build:
      context: ./fleet-management-service
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - STATION_CODE=YEN_SO
      - STATION_NAME=Bến xe Yên Sở
      - DATABASE_URL=postgresql://fleet_user:${FLEET_DB_PASSWORD}@fleet-postgres-yen-so:5432/fleet_management_yen_so_db
      - JWT_SECRET=${FLEET_JWT_SECRET_YEN_SO}
      - REDIS_URL=redis://redis-yen-so:6379
      - API_GATEWAY_URL=https://api.sieubook.com
      - CLOUD_SYNC_ENABLED=true
      - fleet-logs-yen-so:/app/logs
    depends_on:
      - fleet-postgres-yen-so
      - redis-yen-so
    restart: unless-stopped
    networks:
      - yen-so-network

  fleet-postgres-yen-so:
    image: postgres:15
    environment:
      - POSTGRES_DB=fleet_management_yen_so_db
      - POSTGRES_USER=fleet_user
      - POSTGRES_PASSWORD=${FLEET_DB_PASSWORD}
      - POSTGRES_INITDB_ARGS=--encoding=UTF-8 --lc-collate=C --lc-ctype=C
    volumes:
      - fleet-postgres-data-yen-so:/var/lib/postgresql/data
      - ./deployment/yen-so/database/init:/docker-entrypoint-initdb.d:ro
    ports:
      - "5432:5432"
    restart: unless-stopped
    networks:
      - yen-so-network

  redis-yen-so:
    image: redis:7-alpine
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis-data-yen-so:/data
    ports:
      - "6379:6379"
    restart: unless-stopped
    networks:
      - yen-so-network

  nginx-yen-so:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deployment/yen-so/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./deployment/yen-so/ssl:/etc/nginx/ssl:ro
    depends_on:
      - fleet-management-yen-so
    restart: unless-stopped
    networks:
      - yen-so-network

networks:
  yen-so-network:
    driver: bridge

volumes:
  fleet-postgres-data-yen-so:
  redis-data-yen-so:
  fleet-logs-yen-so:
```

**Hưng Yên Station - docker-compose.hung-yen.yml**:
```yaml
version: '3.8'

services:
  fleet-management-hung-yen:
    build:
      context: ./fleet-management-service
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - STATION_CODE=HUNG_YEN
      - STATION_NAME=Bến xe Hưng Yên
      - DATABASE_URL=postgresql://fleet_user:${FLEET_DB_PASSWORD}@fleet-postgres-hung-yen:5432/fleet_management_hung_yen_db
      - JWT_SECRET=${FLEET_JWT_SECRET_HUNG_YEN}
      - REDIS_URL=redis://redis-hung-yen:6379
      - API_GATEWAY_URL=https://api.sieubook.com
      - CLOUD_SYNC_ENABLED=true
      - fleet-logs-hung-yen:/app/logs
    depends_on:
      - fleet-postgres-hung-yen
      - redis-hung-yen
    restart: unless-stopped
    networks:
      - hung-yen-network

  fleet-postgres-hung-yen:
    image: postgres:15
    environment:
      - POSTGRES_DB=fleet_management_hung_yen_db
      - POSTGRES_USER=fleet_user
      - POSTGRES_PASSWORD=${FLEET_DB_PASSWORD}
      - POSTGRES_INITDB_ARGS=--encoding=UTF-8 --lc-collate=C --lc-ctype=C
    volumes:
      - fleet-postgres-data-hung-yen:/var/lib/postgresql/data
      - ./deployment/hung-yen/database/init:/docker-entrypoint-initdb.d:ro
    ports:
      - "5432:5432"
    restart: unless-stopped
    networks:
      - hung-yen-network

  redis-hung-yen:
    image: redis:7-alpine
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis-data-hung-yen:/data
    ports:
      - "6379:6379"
    restart: unless-stopped
    networks:
      - hung-yen-network

  nginx-hung-yen:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deployment/hung-yen/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./deployment/hung-yen/ssl:/etc/nginx/ssl:ro
    depends_on:
      - fleet-management-hung-yen
    restart: unless-stopped
    networks:
      - hung-yen-network

networks:
  hung-yen-network:
    driver: bridge

volumes:
  fleet-postgres-data-hung-yen:
  redis-data-hung-yen:
  fleet-logs-hung-yen:
```

**Central Cloud E-commerce Service - docker-compose.cloud.yml**:
```yaml
version: '3.8'

services:
  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    environment:
      - YEN_SO_FLEET_URL=https://yen-so-station.sieubook.com
      - HUNG_YEN_FLEET_URL=https://hung-yen-station.sieubook.com
      - ECOMMERCE_SERVICE_URL=http://ecommerce-service:3002
      - REDIS_URL=redis://redis-cloud:6379
    depends_on:
      - ecommerce-service
      - redis-cloud

  ecommerce-service:
    build: ./ecommerce-service
    ports:
      - "3002:3002"
    environment:
      - DATABASE_URL=postgresql://ecommerce_user:${ECOMMERCE_DB_PASSWORD}@ecommerce-postgres:5432/ecommerce_db
      - JWT_SECRET=${ECOMMERCE_JWT_SECRET}
      - REDIS_URL=redis://redis-cloud:6379
      - YEN_SO_FLEET_URL=https://yen-so-station.sieubook.com
      - HUNG_YEN_FLEET_URL=https://hung-yen-station.sieubook.com
    depends_on:
      - ecommerce-postgres
      - redis-cloud

  ecommerce-postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=ecommerce_db
      - POSTGRES_USER=ecommerce_user
      - POSTGRES_PASSWORD=${ECOMMERCE_DB_PASSWORD}
    volumes:
      - ecommerce-postgres-data:/var/lib/postgresql/data

  redis-cloud:
    image: redis:7-alpine
    volumes:
      - redis-cloud-data:/data

volumes:
  ecommerce-postgres-data:
  redis-cloud-data:
```
```

### Phase 8: Testing and Quality Assurance (Week 9-10)

#### 8.1 Testing Strategy

**Unit Testing**:
- Test individual services independently
- Mock external service dependencies
- Maintain existing test coverage

**Integration Testing**:
- Test inter-service communication
- Test database transactions across services
- Test message queue functionality

**End-to-End Testing**:
- Test complete user workflows
- Test both employee and customer journeys
- Performance testing under load

#### 8.2 Monitoring and Observability

**Logging**:
```typescript
@Injectable()
export class LoggerService {
  private logger = winston.createLogger({
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json(),
      winston.format.label({ label: 'fleet-management-service' })
    ),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: 'app.log' })
    ]
  });
}
```

**Health Checks**:
```typescript
@Controller('health')
export class HealthController {
  constructor(
    private databaseService: DatabaseService,
    private messageQueueService: MessageQueueService
  ) {}

  @Get()
  async getHealth(): Promise<HealthCheckResult> {
    const checks = await Promise.allSettled([
      this.databaseService.ping(),
      this.messageQueueService.ping()
    ]);

    return {
      status: checks.every(check => check.status === 'fulfilled') ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: checks[0].status === 'fulfilled' ? 'up' : 'down',
        messageQueue: checks[1].status === 'fulfilled' ? 'up' : 'down'
      }
    };
  }
}
```

## Multi-Location Implementation Checklist

### Pre-Migration
- [ ] Code review and documentation of current system
- [ ] Identify all data dependencies between modules
- [ ] **Set up on-premise infrastructure at both stations**
- [ ] **Configure VPN/secure connections between stations**
- [ ] **Set up development environments for multi-location testing**
- [ ] Create migration scripts and rollback procedures
- [ ] **Plan cross-station data synchronization strategy**

### Infrastructure Setup
- [ ] **Install and configure on-premise servers at Yên Sở station**
- [ ] **Install and configure on-premise servers at Hưng Yên station**
- [ ] **Set up PostgreSQL databases at both locations**
- [ ] **Configure Redis instances at both locations**
- [ ] **Set up HTTPS/TLS for secure cloud communication**
- [ ] **Set up monitoring and backup systems per location**

### Database Migration
- [ ] **Create separate databases per station**
  - [ ] `fleet_management_yen_so_db` at Yên Sở
  - [ ] `fleet_management_hung_yen_db` at Hưng Yên
  - [ ] `ecommerce_db` at central cloud
- [ ] **Migrate entities to respective station databases**
- [ ] **Set up station-to-cloud data publishing mechanisms**
- [ ] **Implement station-specific data isolation**
- [ ] Test data integrity and consistency per location

### Service Development
- [ ] **Implement Independent Fleet Management Service per Station**
  - [ ] Station-specific configuration management
  - [ ] Station-to-cloud data publishing service
  - [ ] Location-aware authentication
  - [ ] Cloud communication protocols
- [ ] **Implement Station-Aggregating E-commerce Service**
  - [ ] Multi-station data aggregation
  - [ ] Independent booking per station
  - [ ] Failover mechanisms for station outages
- [ ] **Set up Station-Aggregating API Gateway**
  - [ ] Station routing logic
  - [ ] Multi-station data aggregation
  - [ ] Load balancing and failover
- [ ] **Implement station-to-cloud communication**
  - [ ] Real-time schedule publishing
  - [ ] Independent booking per station
  - [ ] Offline mode handling per station
- [ ] **Add location-specific authentication and authorization**

### Network and Security
- [ ] **Set up SSL certificates for each location**
- [ ] **Implement network security policies**
- [ ] **Configure firewall rules for station-to-cloud communication**
- [ ] **Set up backup and disaster recovery procedures per station**

### Testing and Deployment
- [ ] **Unit and integration testing per location**
- [ ] **Station-to-cloud communication testing**
- [ ] **Network failure simulation and recovery testing per station**
- [ ] **Performance testing under various network conditions**
- [ ] **Security testing for station-to-cloud communication**
- [ ] **Set up location-specific monitoring and logging**
- [ ] **Deploy to staging environment at both stations**
- [ ] **User acceptance testing at both locations**
- [ ] **Production deployment coordination**

### Location-Specific Operations
- [ ] **Train staff at both stations on new system**
- [ ] **Set up local IT support procedures**
- [ ] **Configure location-specific business rules**
- [ ] **Test offline mode operations**
- [ ] **Implement local backup procedures**

### Post-Migration
- [ ] **Monitor system performance at both locations**
- [ ] **Monitor station-to-cloud communication health**
- [ ] **Monitor error rates and service health per location**
- [ ] **Collect user feedback from both stations**
- [ ] **Optimize performance bottlenecks per station**
- [ ] **Plan for additional station scaling**
- [ ] **Review and optimize data publishing processes**

## Benefits of This Architecture

### Scalability
- Each service can be scaled independently based on demand
- E-commerce service likely needs more resources during peak booking times
- Fleet management service has more predictable resource needs

### Technology Flexibility
- Can use different technology stacks for each service if needed
- Easier to upgrade or replace individual services
- Team specialization possible

### Deployment Independence
- Deploy services independently
- Reduce deployment risks
- Faster development cycles

### Data Security
- Separate sensitive employee data from customer data
- Different security policies for each service
- Easier compliance management

## Potential Challenges and Mitigation

### Data Consistency
**Challenge**: Maintaining consistency across services
**Mitigation**:
- Implement saga pattern for distributed transactions
- Use eventual consistency where possible
- Implement compensating actions for failures

### Network Latency
**Challenge**: Inter-service communication overhead
**Mitigation**:
- Cache frequently accessed data
- Implement circuit breaker pattern
- Optimize API calls and batch operations

### Operational Complexity
**Challenge**: Managing multiple services
**Mitigation**:
- Implement comprehensive monitoring
- Use infrastructure as code
- Automate deployment processes
- Implement centralized logging

### Development Complexity
**Challenge**: Coordinating changes across services
**Mitigation**:
- Implement API versioning
- Use contract testing
- Maintain clear service boundaries
- Document inter-service dependencies

## Multi-Location Timeline Summary

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| 1 | Week 1-2 | **Independent station service structure, on-premise infrastructure setup** |
| 2 | Week 2-3 | **HTTPS/TLS setup, station-to-cloud communication, database per location** |
| 3 | Week 3-4 | **Location-specific authentication and authorization** |
| 4 | Week 4-6 | **Station-specific data migration and cloud publishing** |
| 5 | Week 6-8 | **Independent station API implementation and data aggregation** |
| 6 | Week 8-9 | **Station-to-cloud communication and failover mechanisms** |
| 7 | Week 9-11 | **On-premise deployment and infrastructure per station** |
| 8 | Week 11-12 | **Independent station testing, staff training, and quality assurance** |

**Total Estimated Time**: 12 weeks (3 months)

### Critical Path Items
- **Week 1**: Hardware procurement and installation at both stations
- **Week 2**: Network infrastructure and HTTPS/TLS setup
- **Week 4-5**: Station-specific data migration (simplified without cross-station sync)
- **Week 9-10**: Coordinated deployment across all locations
- **Week 11-12**: Staff training and go-live preparation

### Location-Specific Milestones

**Yên Sở Station Readiness**:
- Hardware installation: Week 1
- Database setup: Week 2
- Service deployment: Week 9
- Staff training: Week 11
- Go-live: Week 12

**Hưng Yên Station Readiness**:
- Hardware installation: Week 1
- Database setup: Week 2
- Service deployment: Week 9
- Staff training: Week 11
- Go-live: Week 12

**Cloud E-commerce Service**:
- Development: Week 6-8
- Integration testing: Week 9-10
- Production deployment: Week 11

## Next Steps

1. **Review and Approve Multi-Location Architecture**: Review this updated document with stakeholders
2. **Infrastructure Procurement**:
   - Order hardware for both Yên Sở and Hưng Yên stations
   - Plan network infrastructure and HTTPS/TLS setup
   - Coordinate with station management for installation
3. **Set Up Development Environment**:
   - Create separate repositories for multi-location deployment
   - Set up HTTPS/TLS testing environment
   - Configure development databases per location
4. **Start with Phase 1**: Begin on-premise infrastructure setup and database separation
5. **Implement Station-to-Cloud Communication Early**: Set up HTTPS/TLS and test connectivity to cloud
6. **Plan Data Migration Carefully**: Simplified without cross-station synchronization
7. **Coordinate with Station Operations**: Ensure minimal disruption during installation and go-live

## Multi-Location Architecture Benefits

### Enhanced Operational Independence
- Each station can operate independently during network outages
- Local data processing reduces latency for station operations
- Station-specific customizations and configurations

### Improved Data Security and Compliance
- Customer data centralized in cloud for better security
- Operational data kept local per station requirements
- Clear data governance boundaries

### Scalability for Future Expansion
- Easy to add new stations with same deployment pattern
- Proven architecture for multi-location operations
- Independent scaling per station based on traffic

## Conclusion

This multi-location microservices migration provides the foundation for a robust, scalable bus booking system. The on-premise deployment at each station ensures operational independence while maintaining centralized customer-facing services. The 12-week timeline is simplified by removing cross-station synchronization complexity, focusing on independent station operations with cloud aggregation. This architecture will support future expansion to additional bus stations while maintaining high availability and performance.