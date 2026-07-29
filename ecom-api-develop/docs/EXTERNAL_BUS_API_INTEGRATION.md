# External Bus API Integration

This document describes the integration with external bus booking APIs to expand the available bus schedule inventory.

## Overview

The system now supports fetching bus schedules from external APIs in addition to the local database. The integration follows a fallback pattern where:

1. **Primary**: Attempt to fetch schedules from external API
2. **Fallback**: If external API fails or returns no results, use local database

## Architecture

### Components

1. **HttpClientService** (`src/shared/services/http-client.service.ts`)
   - Generic HTTP client with retry logic, error handling, and logging
   - Configurable timeouts and retry policies
   - Handles various HTTP status codes appropriately

2. **ExternalBusApiService** (`src/shared/services/external-bus-api.service.ts`)
   - Implements the external API client interface
   - Handles authentication and API-specific logic
   - Provides health check capabilities

3. **BusScheduleAdapterService** (`src/shared/services/bus-schedule-adapter.service.ts`)
   - Transforms external API responses to internal data structures
   - Validates external data before transformation
   - Handles bus type mapping and data normalization

4. **ExternalApiClient Interface** (`src/shared/interfaces/external-api.interface.ts`)
   - Defines the contract for external API integrations
   - Extensible for future API providers

### Data Flow

```
Client Request
    ↓
BusScheduleController
    ↓
BusScheduleService.searchByPlaceIds()
    ↓
1. searchFromExternalApi() → ExternalBusApiService
    ↓                            ↓
2. If successful ←── BusScheduleAdapterService.transform()
    ↓
3. If failed/empty → Database fallback
    ↓
Response to Client
```

## Configuration

### Environment Variables

Add these environment variables to configure the external API:

```bash
# External Bus API Configuration
EXTERNAL_BUS_API_BASE_URL=https://api.external-bus-service.com
EXTERNAL_BUS_API_KEY=your-api-key-here
EXTERNAL_BUS_API_TIMEOUT=15000
EXTERNAL_BUS_API_RETRIES=3
```

### Configuration Details

- **EXTERNAL_BUS_API_BASE_URL**: Base URL of the external API
- **EXTERNAL_BUS_API_KEY**: API key for authentication (optional)
- **EXTERNAL_BUS_API_TIMEOUT**: Request timeout in milliseconds (default: 15000)
- **EXTERNAL_BUS_API_RETRIES**: Number of retry attempts (default: 3)

## API Contract

### External API Expected Endpoints

The external API should implement these endpoints:

#### 1. Search Bus Schedules
```
GET /v1/bus-schedules/search
Query Parameters:
- from_place_id: number
- to_place_id: number
- departure_date: string (YYYY-MM-DD)
- num_tickets: number
- departure_time_from?: string (HH:MM)
- departure_time_to?: string (HH:MM)
- bus_types?: string (comma-separated)
```

#### 2. Get Schedule by ID
```
GET /v1/bus-schedules/{id}
```

#### 3. Check Availability
```
GET /v1/bus-schedules/{id}/availability
Query Parameters:
- date: string (YYYY-MM-DD)
- tickets: number
```

#### 4. Health Check
```
GET /health
```

### Expected Response Format

```typescript
interface ExternalApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  timestamp?: string;
}

interface ExternalBusSchedule {
  id: string;
  busId: string;
  departurePlaceId: number;
  arrivalPlaceId: number;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  totalSeats: number;
  busType: string;
  busDetails: {
    licensePlate: string;
    brand: string;
    model: string;
    images?: string[];
  };
  fleetDetails: {
    name: string;
    phone: string;
    policy?: string;
  };
  route: {
    departurePlaceName: string;
    arrivalPlaceName: string;
    duration: number;
  };
}
```

## Features

### Error Handling
- Network timeouts and retries
- Graceful fallback to database
- Comprehensive logging for debugging
- HTTP status code mapping to appropriate exceptions

### Data Validation
- Validates external API responses before processing
- Filters out invalid schedules
- Ensures data integrity before transformation

### Bus Type Mapping
External bus types are mapped to internal types:
- `sleeper` → `bed`
- `seat`, `standard` → `chair`
- `luxury`, `vip` → `limousine`

### Logging
All operations are logged with appropriate levels:
- **DEBUG**: Request/response details, transformation results
- **WARN**: External API failures, invalid data
- **ERROR**: Critical failures, transformation errors

## Usage Examples

### Testing External API
```bash
# Test the current endpoint (will use external API if configured, otherwise database)
curl -X 'GET' \
  'http://localhost:3001/api/v1/bus-schedules/search?fromPlaceId=24&toPlaceId=42&numTickets=1&departureDate=2024-12-25&departureTimeFrom=08%3A00&departureTimeTo=18%3A00' \
  -H 'accept: application/json' \
  -H 'x-api-key: xxx'
```

### Health Check
The external API service provides a health check method that can be used for monitoring:

```typescript
const isHealthy = await externalBusApiService.healthCheck();
```

## Extending for Additional APIs

To add support for additional external APIs:

1. **Create a new service** implementing `ExternalApiClient` interface
2. **Add configuration** for the new API
3. **Update the bus schedule service** to handle multiple providers
4. **Implement provider-specific adapters** if needed

Example:
```typescript
@Injectable()
export class AnotherBusApiService implements ExternalApiClient {
  // Implement interface methods
}
```

## Troubleshooting

### Common Issues

1. **External API not responding**
   - Check network connectivity
   - Verify API endpoint URLs
   - Check API key validity

2. **Data transformation errors**
   - Verify external API response format
   - Check bus type mappings
   - Review adapter service logs

3. **Authentication failures**
   - Verify API key configuration
   - Check API key permissions
   - Review API documentation for auth requirements

### Monitoring

Monitor these metrics:
- External API response times
- Success/failure rates
- Fallback usage frequency
- Data validation failure rates

### Logs to Check

```bash
# Filter for external API related logs
grep "External" /path/to/logs/app.log

# Check for adapter service logs
grep "BusScheduleAdapterService" /path/to/logs/app.log

# Monitor HTTP client activity
grep "HttpClientService" /path/to/logs/app.log
```

## Quick Start

### 1. Test Current Integration

Test the search endpoint to verify the external API integration is working (will use database fallback if external API not configured):

```bash
curl -X 'GET' \
  'http://localhost:3001/api/v1/bus-schedules/search?fromPlaceId=24&toPlaceId=42&numTickets=1&departureDate=2024-12-25&departureTimeFrom=08%3A00&departureTimeTo=18%3A00' \
  -H 'accept: application/json' \
  -H 'x-api-key: xxx'
```

### 2. Configure External API (Optional)

Add these environment variables to enable external API integration:

```bash
export EXTERNAL_BUS_API_BASE_URL=https://api.external-bus-service.com
export EXTERNAL_BUS_API_KEY=your-api-key-here
export EXTERNAL_BUS_API_TIMEOUT=15000
export EXTERNAL_BUS_API_RETRIES=3
```

### 3. Test External API Integration

Once configured, test the integration with the admin endpoint:

```bash
curl -X 'GET' \
  'http://localhost:3001/api/v1/bus-schedules/admin/test-external-api' \
  -H 'accept: application/json' \
  -H 'x-api-key: xxx'
```

This will return detailed information about the external API status and integration health.