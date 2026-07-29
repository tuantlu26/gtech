# Fleet Management Service

This is a microservice for managing fleet operations including fleets, buses, schedules, and dropoff points. It's designed for bus station employees to manage their fleet data.

## Features

- **Fleet Management**: Create, read, update, and delete fleet information
- **Bus Management**: Manage bus inventory with status tracking
- **Schedule Management**: Handle bus schedules and routes
- **Dropoff Management**: Manage dropoff points for bus routes
- **Place Management**: Manage location data
- **Employee Authentication**: Role-based access control for bus station employees
- **API Documentation**: Swagger/OpenAPI documentation

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Object Storage**: MinIO (S3-compatible)
- **Image Processing**: Sharp
- **Authentication**: JWT
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator
- **Language**: TypeScript

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fleet-service
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**

   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DATABASE_HOST=localhost
   DATABASE_PORT=5432
   DATABASE_USERNAME=postgres
   DATABASE_PASSWORD=password
   DATABASE_NAME=fleet_management_db
   DATABASE_SYNC=false
   DATABASE_LOGGING=false

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=24h

   # Server Configuration
   PORT=3001
   NODE_ENV=development

   # MinIO Configuration
   MINIO_ENDPOINT=localhost
   MINIO_PORT=9000
   MINIO_ACCESS_KEY=minioadmin
   MINIO_SECRET_KEY=minioadmin
   MINIO_USE_SSL=false
   MINIO_BUCKET_NAME=fleet-storage
   ```

4. **Database Setup**

   Make sure PostgreSQL is running and create the database:
   ```sql
   CREATE DATABASE fleet_management_db;
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run start:dev

   # Production mode
   npm run start:prod
   ```

## API Documentation

Once the application is running, you can access the Swagger documentation at:
- **Local**: http://localhost:3001/api/docs

## API Endpoints

### Fleet Management
- `GET /api/v1/fleets` - Get all fleets
- `POST /api/v1/fleets` - Create new fleet
- `GET /api/v1/fleets/:id` - Get fleet by ID
- `PATCH /api/v1/fleets/:id` - Update fleet
- `DELETE /api/v1/fleets/:id` - Delete fleet
- `GET /api/v1/fleets/:id/statistics` - Get fleet statistics

### Bus Management
- `GET /api/v1/fleets/:fleetId/buses` - Get all buses in a fleet
- `POST /api/v1/fleets/:fleetId/buses` - Add new bus to fleet
- `GET /api/v1/fleets/:fleetId/buses/:id` - Get bus by ID
- `PATCH /api/v1/fleets/:fleetId/buses/:id` - Update bus
- `DELETE /api/v1/fleets/:fleetId/buses/:id` - Delete bus

### Bus Image Management
- `POST /api/v1/fleets/:fleetId/buses/:id/images` - Upload bus image
- `GET /api/v1/fleets/:fleetId/buses/:id/images` - Get all bus images
- `DELETE /api/v1/fleets/:fleetId/buses/:id/images/:imageId` - Delete specific image
- `DELETE /api/v1/fleets/:fleetId/buses/:id/images` - Delete all bus images
- `PUT /api/v1/fleets/:fleetId/buses/:id/images/reorder` - Reorder bus images

### Schedule Management
- `GET /api/v1/schedules` - Get all schedules
- `POST /api/v1/schedules` - Create new schedule
- `GET /api/v1/schedules/:id` - Get schedule by ID
- `PATCH /api/v1/schedules/:id` - Update schedule
- `DELETE /api/v1/schedules/:id` - Delete schedule

### Authentication
- `POST /api/v1/auth/login` - Employee login
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `POST /api/v1/auth/logout` - Employee logout

## Database Schema

### Entities

1. **BusStationEmployee**
   - Employee authentication and role management
   - Roles: ADMIN, MANAGER, OPERATOR

2. **Fleet**
   - Fleet information and contact details
   - One-to-many relationship with buses

3. **Bus**
   - Bus details including license plate, model, capacity
   - Status tracking (ACTIVE, MAINTENANCE, RETIRED)
   - Many-to-one relationship with fleet

4. **BusSchedule**
   - Schedule information with departure/arrival times
   - Pricing and seat availability
   - Relationships with bus and places

5. **Place**
   - Location data with coordinates
   - Used for departure and arrival locations

6. **BusDropOff**
   - Dropoff points for specific schedules
   - Location and estimated arrival time

## Development

### Project Structure

```
src/
├── auth/                 # Authentication module
├── bus/                  # Bus management module
├── bus-dropoff/         # Dropoff management module
├── bus-schedule/        # Schedule management module
├── config/              # Configuration files
├── employees/           # Employee management module
├── fleet/               # Fleet management module
├── inventory/           # Ticket inventory module
├── places/              # Places management module
├── shared/              # Shared utilities
├── app.module.ts        # Main application module
└── main.ts              # Application entry point
```

### Running Tests

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

### Code Style

The project uses ESLint and Prettier for code formatting:

```bash
# Lint code
npm run lint

# Format code
npm run format
```

## Deployment

### Docker

1. **Build Docker image**
   ```bash
   docker build -t fleet-management-service .
   ```

2. **Run with Docker Compose**
   ```bash
   # Using Docker Compose v2
   docker compose up -d

   # Or using Docker Compose v1
   docker-compose up -d
   ```

   This will start:
   - Fleet Management Service (port 3001)
   - PostgreSQL Database (port 5433)
   - MinIO Object Storage (ports 9000, 9001)

3. **Access MinIO Console**

   Once running, access the MinIO console at:
   - URL: http://localhost:9001
   - Username: minioadmin
   - Password: minioadmin

## Object Storage (MinIO)

The service uses MinIO for storing and managing bus images. MinIO provides S3-compatible object storage with the following features:

- **Automatic Image Processing**: Uploaded images are automatically resized into multiple formats (thumbnail, small, medium, large, original)
- **WebP Support**: Optional WebP format generation for better compression
- **Public URLs**: Direct access to stored images via public URLs
- **Bucket Management**: Automatic bucket creation and policy configuration

For detailed information about MinIO integration, see [MinIO Integration Guide](docs/minio-integration.md).

### Environment Variables

Make sure to set the following environment variables in production:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Strong secret key for JWT signing
- `NODE_ENV`: Set to 'production'
- `PORT`: Server port (default: 3001)

## Security

- JWT authentication with role-based access control
- Request validation using class-validator
- CORS enabled for cross-origin requests
- Environment variables for sensitive configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
