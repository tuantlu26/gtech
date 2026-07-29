# Authentication API

## Sign In

### POST /auth/sign-in

Authenticates a user with email and password credentials.

#### Request Body

```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

#### Validation Rules

- `email`: Must be a valid email address
- `password`: Must be at least 6 characters long

#### Success Response (200 OK)

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "john.doe@example.com",
    "fullName": "John Doe",
    "role": "operator",
    "employeeId": "EMP001"
  }
}
```

#### Error Responses

**401 Unauthorized**
```json
{
  "statusCode": 401,
  "message": "Invalid email or password"
}
```

**400 Bad Request**
```json
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must be longer than or equal to 6 characters"
  ],
  "error": "Bad Request"
}
```

#### Usage Example

```bash
curl -X POST http://localhost:3000/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

#### Using the Access Token

Include the access token in the Authorization header for protected endpoints:

```bash
curl -X GET http://localhost:3000/fleets \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Test Endpoint

### POST /auth/test

A simple test endpoint to verify the auth module is working.

#### Success Response (200 OK)

```json
{
  "message": "Auth module is working"
}
```