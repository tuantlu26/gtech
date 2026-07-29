# Seed API Documentation

This document describes how to use the Seed API to populate the database with initial user accounts and data.

## Overview

The Seed API provides an HTTP endpoint to trigger database seeding, which will create initial user accounts for testing and development purposes.

## Endpoint

```
POST /v1/admin/seed
```

### Authentication

- **Required**: Yes
- **Type**: Bearer Token (JWT)
- **Role**: Admin only

### Response

#### Success Response (200 OK)

```json
{
  "message": "Database seeded successfully",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "status": "success"
}
```

#### Error Response (500 Internal Server Error)

```json
{
  "message": "Database seeding failed",
  "error": "Error details",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "status": "error"
}
```

## Seeded Users

The following users will be created when you call the seed API:

### Administrator
- **Email**: `admin@example.com`
- **Password**: `Admin123!`
- **Role**: Admin
- **Employee ID**: EMP001
- **Full Name**: Admin User

### Manager
- **Email**: `manager1@example.com`
- **Password**: `Manager123!`
- **Role**: Manager
- **Employee ID**: EMP002
- **Full Name**: Manager One

### Operator
- **Email**: `operator1@example.com`
- **Password**: `Operator123!`
- **Role**: Operator
- **Employee ID**: EMP005
- **Full Name**: Operator One

### Additional Test Users

The seed will also create additional manager and operator accounts for testing:

- **Managers**: manager2@example.com, manager3@example.com
- **Operators**: operator2@example.com through operator6@example.com

All use the same password pattern: `[Role]123!`

## Usage Examples

### Using cURL

```bash
# First, sign in to get the JWT token
curl -X POST http://localhost:3000/v1/auth/sign-in \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'

# Use the token from the response to call the seed API
curl -X POST http://localhost:3000/v1/admin/seed \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

### Using Postman

1. **Sign In**:
   - Method: POST
   - URL: `http://localhost:3000/v1/auth/sign-in`
   - Body (JSON):
     ```json
     {
       "email": "admin@example.com",
       "password": "Admin123!"
     }
     ```

2. **Call Seed API**:
   - Method: POST
   - URL: `http://localhost:3000/v1/admin/seed`
   - Headers: `Authorization: Bearer YOUR_JWT_TOKEN`

### Using JavaScript/TypeScript

```typescript
const API_BASE_URL = 'http://localhost:3000/v1';

async function seedDatabase() {
  try {
    // First sign in
    const signInResponse = await fetch(`${API_BASE_URL}/auth/sign-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'Admin123!',
      }),
    });

    const { access_token } = await signInResponse.json();

    // Call seed API
    const seedResponse = await fetch(`${API_BASE_URL}/admin/seed`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await seedResponse.json();
    console.log('Seed result:', result);
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seedDatabase();
```

## Important Notes

1. **Idempotent Operation**: The seed operation is designed to be idempotent. If users already exist in the database, the seeding will be skipped.

2. **Development Only**: These credentials are intended for development and testing purposes only. In production environments:
   - Use strong, unique passwords
   - Force users to change passwords on first login
   - Consider using environment variables for sensitive data

3. **Admin Access Required**: Only users with the Admin role can call this endpoint.

4. **Database State**: The seeding process will only create users if the employee table is empty. If you need to re-seed, you may need to clear existing data first.

## Testing the API

You can test if the admin module is working correctly using the test endpoint:

```
GET /v1/admin/test
```

This endpoint returns information about available admin endpoints and confirms the module is working.

## Troubleshooting

### 401 Unauthorized
- Ensure you're including a valid JWT token in the Authorization header
- Check that the token hasn't expired
- Verify you're using an admin account

### 403 Forbidden
- Ensure the authenticated user has the Admin role
- Check that role-based access control is properly configured

### 500 Internal Server Error
- Check database connectivity
- Verify environment variables are properly configured
- Check application logs for detailed error information