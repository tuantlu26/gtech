# Authentication System

This document describes the authentication system implemented in the Fleet Management Service.

## Overview

The service uses a dual authentication system:
1. **JWT Authentication** - For employee access to all endpoints
2. **API Key Authentication** - For service-to-service communication (specifically for the search endpoint)

## Authentication Methods

### 1. JWT Authentication

JWT (JSON Web Token) authentication is used for employee access. All endpoints require JWT authentication by default.

#### How to Use:
1. Sign in using the `/api/v1/auth/sign-in` endpoint with email and password
2. Include the returned JWT token in the `Authorization` header: `Bearer <token>`

#### Example:
```bash
# Sign in
curl -X POST http://localhost:3001/api/v1/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{"email": "employee@example.com", "password": "password123"}'

# Use the token
curl -X GET http://localhost:3001/api/v1/fleets \
  -H "Authorization: Bearer <your-jwt-token>"
```

### 2. API Key Authentication

API Key authentication is used for service-to-service communication, specifically for the bus schedule search endpoint.

#### How to Use:
Include the API key in the `x-api-key` header or as a query parameter `apiKey`.

#### Example:
```bash
# Using header
curl -X GET "http://localhost:3001/api/v1/bus-schedules/search?fromPlaceId=1&toPlaceId=2&numTickets=2&departureDate=2024-12-25" \
  -H "x-api-key: your-api-key"

# Using query parameter
curl -X GET "http://localhost:3001/api/v1/bus-schedules/search?fromPlaceId=1&toPlaceId=2&numTickets=2&departureDate=2024-12-25&apiKey=your-api-key"
```

### 3. Dual Authentication (JWT or API Key)

The bus schedule search endpoint (`/api/v1/bus-schedules/search`) accepts both JWT and API key authentication:
- **JWT**: For employee access
- **API Key**: For other services to search bus schedules

## Environment Variables

Add these environment variables to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random

# API Key Configuration
API_KEY=your-api-key-for-external-services
```

## Swagger Documentation

The API documentation includes authentication schemas:

1. **JWT-auth**: Bearer token authentication
2. **api-key**: API key authentication via `x-api-key` header

Access the Swagger documentation at: `http://localhost:3001/api/docs`

## Public Endpoints

The following endpoints do not require authentication:
- `POST /api/v1/auth/sign-in` - Sign in endpoint
- `POST /api/v1/auth/test` - Auth module test endpoint

## Protected Endpoints

All other endpoints require JWT authentication by default, except:
- `GET /api/v1/bus-schedules/search` - Accepts both JWT and API key authentication

## Security Features

1. **Global Authentication**: JWT authentication is applied globally to all endpoints
2. **Public Decorator**: Specific endpoints can be marked as public using the `@Public()` decorator
3. **Dual Authentication**: Critical endpoints can accept multiple authentication methods
4. **Token Validation**: JWT tokens are validated for expiration and signature
5. **API Key Validation**: API keys are validated against environment configuration

## Error Responses

### 401 Unauthorized
Returned when:
- No authentication token/key is provided
- Invalid JWT token
- Invalid API key
- Expired JWT token

### 403 Forbidden
Returned when:
- Valid authentication but insufficient permissions (if role-based access is implemented)

## Implementation Details

### Guards
- `JwtAuthGuard`: Global JWT authentication guard
- `ApiKeyGuard`: API key validation guard
- `JwtOrApiKeyGuard`: Composite guard accepting either JWT or API key

### Decorators
- `@Auth()`: Applies JWT authentication with Swagger documentation
- `@AuthWithApiKey()`: Applies dual authentication (JWT or API key)
- `@Public()`: Marks endpoints as public (bypasses global authentication)

### Strategies
- `JwtStrategy`: Validates JWT tokens and extracts user information
- No Passport strategy for API key (handled directly in guard for simplicity)