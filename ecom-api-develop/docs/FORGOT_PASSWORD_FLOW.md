# Forgot Password Flow

This document describes the complete forgot password implementation with OTP verification.

## Flow Overview

1. **Request Password Reset OTP** → User provides phone number
2. **Verify Reset OTP** → User enters OTP code, receives temporary reset token
3. **Reset Password** → User sets new password using the reset token

## API Endpoints

### 1. Request Password Reset OTP
```http
POST /v1/auth/forgot-password
Content-Type: application/json

{
  "phone_number": "+84901234567"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Password reset OTP sent successfully. Please check your phone.",
  "otpRequestId": 123
}
```

**Error Responses:**
- `404`: Phone number not registered
- `400`: Phone not verified or no password set
- `429`: Rate limited (too many requests)

### 2. Verify Reset OTP
```http
POST /v1/auth/verify-reset-otp
Content-Type: application/json

{
  "phone_number": "+84901234567",
  "otp_code": "123456"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "OTP verified successfully. You can now reset your password."
}
```

**Note:** The `access_token` is a temporary reset token that expires in **15 minutes**.

### 3. Reset Password
```http
POST /v1/auth/reset-password
Content-Type: application/json
Authorization: Bearer <reset_token_from_step_2>

{
  "password": "NewSecurePassword123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "phone_number": "+84901234567",
    "full_name": "User Name",
    "email": "user@example.com",
    "is_phone_verified": true,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Password reset successfully"
}
```

**Note:** The new `access_token` is a regular JWT token for normal app usage.

## Security Features

### Rate Limiting
- Users can only request OTP once every **5 minutes**
- Same rate limiting applies to all OTP types (signup, login, password reset)

### Token Security
- Reset tokens expire in **15 minutes**
- Reset tokens can only be used for password reset (not other endpoints)
- Regular JWT tokens are issued after successful password reset

### Validation
- Phone number must be registered and verified
- User must have a password set (not just OTP-verified)
- Account must be active

## Error Handling

### Common Error Responses

**Rate Limited (429):**
```json
{
  "success": false,
  "error_type": "RATE_LIMITED",
  "message": "You can only request OTP once every 5 minutes. Please wait 3 more minutes (180 seconds).",
  "rate_limit_info": {
    "remaining_seconds": 180,
    "remaining_minutes": 3,
    "next_allowed_at": "2024-01-01T10:05:00.000Z"
  }
}
```

**Invalid/Expired OTP (401):**
```json
{
  "success": false,
  "message": "Invalid OTP code"
}
```

**Invalid Reset Token (401):**
```json
{
  "success": false,
  "message": "Invalid token type for password reset"
}
```

## Implementation Notes

### Why No Separate Guard?
Initially, a separate `PasswordResetAuthGuard` was considered, but the simpler approach uses the existing `JwtAuthGuard` with additional validation in the controller method. This:
- Reduces complexity
- Reuses existing authentication infrastructure
- Still provides adequate security through token validation

### OTP Request Tracking
All OTP requests are tracked in the `otp_requests` table with:
- Type: `password_reset`
- Status tracking (pending → sent → verified)
- SMS delivery confirmation via callbacks
- Expiration and rate limiting

### SMS Integration
- Uses eSMS API for SMS delivery
- Supports sandbox mode for development
- Comprehensive logging and error handling
- Delivery status callbacks for tracking