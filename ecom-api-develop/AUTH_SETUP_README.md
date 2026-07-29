# Authentication System Setup Guide

This document explains how to set up and use the SMS-based OTP authentication system with JWT tokens.

## Overview

The authentication system provides:
- **Sign up** with phone number verification via SMS OTP
- **OTP verification** to confirm phone number ownership
- **Password setup** after successful verification
- **Sign in** with phone number and password using JWT tokens
- **Protected routes** using JWT authentication

## Environment Configuration

Add the following environment variables to your `.env` file:

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# SMS API Configuration (Optional - will simulate if not provided)
SMS_API_URL=https://api.your-sms-provider.com/send
SMS_API_KEY=your-sms-api-key
SMS_FROM=SieuBooking

# Database Configuration (if not already set)
DATABASE_URL=postgresql://username:password@host:port/database
```

## SMS Provider Setup

### Option 1: Use Simulation Mode (Development)
If `SMS_API_URL` and `SMS_API_KEY` are not provided, the system will log OTP codes to the console instead of sending real SMS messages. This is perfect for development and testing.

### Option 2: Configure Real SMS Provider
Replace the SMS service implementation in `src/auth/services/sms.service.ts` with your preferred SMS provider:

#### Popular SMS Providers:
- **Twilio**: Global SMS service
- **AWS SNS**: Amazon's SMS service
- **Vonage (Nexmo)**: International SMS
- **SpeedSMS**: Vietnamese SMS provider
- **Viettel SMS**: Vietnamese telecom SMS

#### Example for Twilio:
```typescript
// In sms.service.ts, replace the API call with:
const response = await axios.post(
  `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
  new URLSearchParams({
    To: phoneNumber,
    From: this.smsFrom,
    Body: message,
  }),
  {
    auth: {
      username: accountSid,
      password: authToken,
    },
  }
);
```

## API Endpoints

### 1. Sign Up
**POST** `/api/v1/auth/signup`

Registers a new user and sends OTP via SMS.

```json
{
  "phone_number": "+84901234567"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "phone_number": "+84901234567",
    "is_phone_verified": false,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  },
  "message": "OTP sent successfully. Please verify your phone number."
}
```

### 2. Verify OTP
**POST** `/api/v1/auth/verify-otp`

Verifies the OTP code sent via SMS and returns a JWT token.

```json
{
  "phone_number": "+84901234567",
  "otp_code": "123456"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "phone_number": "+84901234567",
    "is_phone_verified": true,
    "is_active": true
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Phone number verified successfully. You can now set your password."
}
```

### 3. Set Password
**POST** `/api/v1/auth/set-password`

Sets the user password using the JWT token from OTP verification.

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```json
{
  "password": "MySecurePassword123!",
  "full_name": "Nguyen Van A",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "phone_number": "+84901234567",
    "full_name": "Nguyen Van A",
    "email": "user@example.com",
    "is_phone_verified": true,
    "is_active": true
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Password set successfully. You are now signed in."
}
```

### 4. Sign In
**POST** `/api/v1/auth/signin`

Signs in with phone number and password.

```json
{
  "phone_number": "+84901234567",
  "password": "MySecurePassword123!"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "phone_number": "+84901234567",
    "full_name": "Nguyen Van A",
    "is_phone_verified": true,
    "is_active": true
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Signed in successfully."
}
```

### 5. Get Profile
**GET** `/api/v1/auth/profile`

Gets the current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "id": 1,
  "phone_number": "+84901234567",
  "full_name": "Nguyen Van A",
  "email": "user@example.com",
  "is_phone_verified": true,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

## Authentication Flow

### Complete Registration Flow:
1. **Sign Up**: `POST /api/v1/auth/signup` with phone number
2. **Receive SMS**: User receives OTP code via SMS
3. **Verify OTP**: `POST /api/v1/auth/verify-otp` with phone number and OTP → **Receive JWT token**
4. **Set Password**: `POST /api/v1/auth/set-password` with JWT token, password and optional details → **Receive updated JWT token**
5. **User is now fully registered and signed in** with JWT token

### Sign In Flow:
1. **Sign In**: `POST /api/v1/auth/signin` with phone number and password
2. **Receive JWT**: Use the access token for authenticated requests

## Using JWT Authentication

### In API Requests:
Add the JWT token to the Authorization header:
```
Authorization: Bearer your-jwt-token-here
```

### In Your Controllers:
Use the `@UseGuards(JwtAuthGuard)` decorator to protect routes:

```typescript
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Get('protected-route')
async protectedRoute(@Request() req) {
  // req.user contains the authenticated user
  const user = req.user;
  return { message: `Hello ${user.full_name}` };
}
```

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt with 12 salt rounds
- **OTP Expiration**: OTP codes expire after 5 minutes
- **JWT Expiration**: JWT tokens expire after 7 days (configurable)
- **Phone Verification**: Users must verify their phone number before setting password
- **Account Deactivation**: Inactive accounts cannot sign in

## Testing

### Development Testing:
If SMS is not configured, OTP codes will be logged to the console:
```
[SmsService] SMS API not configured. Would send OTP 123456 to +84901234567
```

### API Testing:
Use the Swagger documentation at `/api/docs` to test all endpoints interactively.

### Admin Test Endpoint:
**GET** `/api/v1/auth/admin/test` - Returns a simple test message to verify the auth module is working.

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- **400 Bad Request**: Invalid input data, phone not verified, password already set
- **401 Unauthorized**: Invalid credentials, expired OTP, invalid JWT
- **404 Not Found**: User not found
- **409 Conflict**: Phone number already registered

## Database Schema

The `users` table includes:
- `id` (Primary Key)
- `phone_number` (Unique)
- `password` (Hashed)
- `full_name` (Optional)
- `email` (Optional)
- `is_phone_verified` (Boolean)
- `otp_code` (Temporary)
- `otp_expires_at` (Timestamp)
- `is_active` (Boolean)
- `created_at` & `updated_at` (Timestamps)

## Next Steps

1. Configure your SMS provider credentials in `.env`
2. Set a strong JWT secret in production
3. Test the complete flow using Swagger UI
4. Integrate JWT authentication in your existing controllers
5. Consider adding refresh token functionality for enhanced security