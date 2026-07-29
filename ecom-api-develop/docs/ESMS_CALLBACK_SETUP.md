# eSMS Callback System Setup

This document explains how to configure and use the eSMS callback system for automatic SMS delivery status tracking.

## Overview

The callback system automatically updates OTP request statuses when eSMS reports delivery confirmations. This provides real-time tracking of SMS delivery without manual polling.

## Configuration

### Environment Variables

Add these to your `.env` file:

```env
# eSMS API Configuration
ESMS_API_KEY=your_esms_api_key_here
ESMS_SECRET_KEY=your_esms_secret_key_here
ESMS_BRANDNAME=your_registered_brandname
ESMS_SANDBOX=0  # Set to 1 for testing

# Callback Configuration
API_BASE_URL=https://your-domain.com  # Your public API URL
```

### Public URL Requirements

⚠️ **Important**: Your API must be publicly accessible for eSMS callbacks to work.

- **Development**: Use ngrok or similar tools: `API_BASE_URL=https://abc123.ngrok.io`
- **Production**: Use your actual domain: `API_BASE_URL=https://api.yourdomain.com`

## How It Works

### 1. SMS Request Flow
```
User requests OTP → SMS Service saves request → eSMS API call with CallbackUrl
```

### 2. Callback Flow
```
eSMS delivers SMS → eSMS calls your webhook → Status updated in database
```

### 3. Status Progression
```
PENDING → SENT → DELIVERED/DELIVERY_FAILED → VERIFIED
```

## Callback Endpoint

### URL Pattern
```
GET {API_BASE_URL}/v1/auth/sms/callback
```

### Example Callback
According to [eSMS documentation](https://developers.esms.vn/esms-api/callback-url):

```
GET /v1/auth/sms/callback?SMSID=dc712784-9c5f-4c69-b9a8-ea69d56adc9a87&SendFailed=2&SendStatus=5&SendSuccess=0&TotalPrice=0.0000&TotalReceiver=2&TotalSent=2&RequestId=otp_1703123456789_abc123def&TypeId=2&telcoid=1&phonenumber=0901888484
```

## Status Mappings

| eSMS SendStatus | Our Status | Description |
|----------------|------------|-------------|
| 1 | PENDING | Waiting for approval |
| 2 | SENT | Waiting to send |
| 4 | FAILED | Rejected |
| 5 + Success > 0 | DELIVERED | Successfully delivered |
| 5 + Failed > 0 | DELIVERY_FAILED | Delivery failed |
| 7 | SENT | Sent, waiting for report |

## Monitoring & Debugging

### Admin Endpoints

```bash
# Get delivery statistics
GET /v1/auth/admin/sms-stats

# View OTP requests for a phone number
GET /v1/auth/admin/otp-requests/+84901234567?limit=10

# Get specific OTP request details
GET /v1/auth/admin/otp-request/123
```

### Example Statistics Response
```json
{
  "total_requests": 150,
  "pending": 5,
  "sent": 10,
  "delivered": 120,
  "failed": 3,
  "delivery_failed": 2,
  "verified": 110,
  "expired": 10,
  "delivery_rate": 95.24,
  "verification_rate": 73.33
}
```

## Database Schema

### New Fields in `otp_requests` Table

```sql
ALTER TABLE otp_requests ADD COLUMN telco_id INTEGER;
ALTER TABLE otp_requests ADD COLUMN final_status VARCHAR(10);
ALTER TABLE otp_requests ADD COLUMN send_success INTEGER DEFAULT 0;
ALTER TABLE otp_requests ADD COLUMN send_failed INTEGER DEFAULT 0;
ALTER TABLE otp_requests ADD COLUMN delivery_confirmed_at TIMESTAMP;
```

## Testing

### 1. Development Setup
```bash
# Install ngrok
npm install -g ngrok

# Expose local server
ngrok http 3000

# Update .env
API_BASE_URL=https://abc123.ngrok.io
ESMS_SANDBOX=1
```

### 2. Test Callback Manually
```bash
curl "http://localhost:3000/v1/auth/sms/callback?SMSID=test123&SendStatus=5&SendSuccess=1&SendFailed=0&RequestId=otp_test_123"
```

## Troubleshooting

### Common Issues

1. **Callbacks not received**
   - Check if `API_BASE_URL` is publicly accessible
   - Verify eSMS account has callback feature enabled
   - Check firewall/proxy settings

2. **OTP requests not found**
   - Ensure `RequestId` or `SMSID` matches database records
   - Check logs for callback processing errors

3. **Status not updating**
   - Verify callback endpoint is working: `GET /v1/auth/sms/callback`
   - Check database connectivity
   - Review application logs

### Logs to Monitor

```bash
# Success logs
INFO: Received eSMS callback for SMSID: abc123
INFO: OTP request 456 marked as DELIVERED (1 successful)

# Warning logs
WARN: No OTP request found for SMSID: abc123 or RequestId: def456

# Error logs
ERROR: Error processing eSMS callback: Database connection failed
```

## Production Considerations

1. **Security**: Add IP whitelisting for eSMS callback IPs
2. **Monitoring**: Set up alerts for high failure rates
3. **Retry Logic**: eSMS retries callbacks 5 times on timeout
4. **Rate Limiting**: Consider rate limiting the callback endpoint

## References

- [eSMS Callback URL Documentation](https://developers.esms.vn/esms-api/callback-url)
- [eSMS SMS OTP/CSKH API](https://developers.esms.vn/esms-api/ham-gui-tin/tin-nhan-sms-otp-cskh)