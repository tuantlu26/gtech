# QR Code Expiration Integration Plan - SIEU Booking App

## 📋 Overview

This document outlines the integration plan for QR code expiration functionality into the existing SIEU Booking application. Based on current code analysis, we will enhance existing components and flow rather than rebuilding from scratch.

## 🎯 Current State Analysis

### Existing Components

- **TicketQRBox** (Bus payments) - Static expiry display
- **VietQRPopup** (Merchant payments) - Basic QR display
- **usePaymentVerification** - Payment status polling (5s interval)
- **formatCountdown/formatExpiry** - Basic time formatting utilities

### Current Flow Issues

1. **Bus booking**: Static expiry text without countdown
2. **Merchant flow**: Countdown exists but not integrated into QR component
3. **Missing**: Real-time QR status polling, visual warnings, expired state handling

## 🏗️ Integration Strategy

### Phase 1: Shared Components Enhancement

#### 1.1 Create Unified Countdown Timer Component

```typescript
// src/shared/components/CountdownTimer.tsx
interface CountdownTimerProps {
  expiresAt: Date;
  onExpire: () => void;
  onTick?: (remainingSeconds: number) => void;
  warningThreshold?: number; // seconds
  className?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps>;
```

#### 1.2 Create QR Status Hook

```typescript
// src/shared/hooks/useQRStatus.ts
interface UseQRStatusOptions {
  orderId: string;
  orderType: 'bus' | 'food';
  pollingInterval?: number;
  expiresAt?: Date;
  enabled?: boolean;
}

export const useQRStatus = (options: UseQRStatusOptions)
```

#### 1.3 Enhanced Time Utilities

```typescript
// src/shared/utils/timeUtils.ts
export const formatTimeRemaining = (seconds: number): string
export const formatExpiryText = (date: Date): string
export const getTimeUntilExpiry = (expiryDate: Date): number
export const isExpired = (expiryDate: Date): boolean
```

### Phase 2: Component Integration

#### 2.1 Enhance TicketQRBox (Bus Payments)

```typescript
// Add countdown timer to existing TicketQRBox
interface TicketQRBoxProps {
  // ... existing props
  expiresAt?: Date; // NEW
  isExpired?: boolean; // NEW
  onExpired?: () => void; // NEW
}
```

**Changes:**

- Replace static `expiryText` with live countdown
- Add visual warning states (< 30 seconds)
- Add expired state with retry options

#### 2.2 Enhance VietQRPopup (Merchant Payments)

```typescript
// Add countdown integration to existing VietQRPopup
interface VietQRPopupProps {
  // ... existing props
  expiresAt?: Date; // NEW
  isExpired?: boolean; // NEW
  onExpired?: () => void; // NEW
}
```

**Changes:**

- Integrate existing countdown with visual indicators
- Add warning animations
- Handle expired state

### Phase 3: API Integration

#### 3.1 Extend Existing APIs

```typescript
// Update existing order types to include expiry
export interface OrderDetailResponse {
  // ... existing fields
  qr_expires_at?: string; // NEW - ISO date string
  qr_is_expired?: boolean; // NEW
}

export interface VietQRPaymentResponse {
  // ... existing fields
  expiresAt?: string; // NEW - ISO date string
}
```

#### 3.2 Enhance usePaymentVerification Hook

```typescript
// Add QR expiration checking to existing hook
export const usePaymentVerification = (
  orderId: string,
  options: UsePaymentVerificationOptions & {
    checkQRExpiration?: boolean; // NEW
    qrExpiresAt?: Date; // NEW
  }
)
```

### Phase 4: Page-Level Integration

#### 4.1 Bus Booking Pages Enhancement

**payment-info.tsx:**

```typescript
// Add QR expiration handling
const qrExpiresAt = useMemo(() => {
  // Extract from API response or calculate default (10 mins)
  return vietQRStore.vietQRData?.expiresAt
    ? new Date(vietQRStore.vietQRData.expiresAt)
    : new Date(Date.now() + 10 * 60 * 1000); // 10 minutes default
}, [vietQRStore.vietQRData]);

const handleQRExpired = useCallback(() => {
  // Show renewal option or redirect to order page
  navigate({ to: "/booking/checkout" });
}, [navigate]);
```

**payment-verification.tsx:**

```typescript
// Add QR status monitoring
const { qrStatus, isQRExpired } = useQRStatus({
  orderId,
  orderType: "bus",
  expiresAt: qrExpiresAt,
  enabled: !!bankInfo && !isPaid,
});
```

#### 4.2 Merchant Pages Enhancement

**qr-payment.tsx:**

```typescript
// Enhance existing expiry handling
const { isExpired, timeRemaining } = useQRStatus({
  orderId: vietQRStore.orderId!,
  orderType: "food",
  expiresAt: expiry ? new Date(expiry) : undefined,
  enabled: true,
});

// Replace setTimeout with proper expiration handling
const handleExpired = useCallback(() => {
  navigate({
    to: "/merchants/order-confirmation",
    search: { qr: qr ?? undefined },
  });
}, [navigate, qr]);
```

**check-payment-status.tsx:**

```typescript
// Use unified countdown component instead of local state
<CountdownTimer
  expiresAt={new Date(expiry)}
  onExpire={handleExpired}
  onTick={(seconds) => setTimeRemaining(seconds)}
  warningThreshold={30}
/>
```

## 📝 Implementation Steps

### Step 1: Create Shared Components (Week 1)

- [ ] `CountdownTimer` component with visual states
- [ ] `useQRStatus` hook with polling logic
- [ ] Time utilities in `timeUtils.ts`
- [ ] Update existing types to include expiry fields

### Step 2: Enhance Existing Components (Week 2)

- [ ] Update `TicketQRBox` to support countdown
- [ ] Update `VietQRPopup` to integrate countdown
- [ ] Enhance `usePaymentVerification` hook
- [ ] Update VietQR store to handle expiry

### Step 3: Page Integration (Week 2-3)

- [ ] Update bus booking pages (payment-info, payment-verification)
- [ ] Update merchant pages (qr-payment, check-payment-status)
- [ ] Add error boundaries and fallback states
- [ ] Implement retry mechanisms

### Step 4: Testing & Polish (Week 3-4)

- [ ] Unit tests for new components and hooks
- [ ] Integration tests for payment flows
- [ ] E2E testing for expiration scenarios
- [ ] Performance optimization and accessibility

## 🔄 Migration Strategy

### Backward Compatibility

- All new props are optional with sensible defaults
- Existing functionality remains unchanged if no expiry data provided
- Gradual rollout using feature flags

### Feature Flags

```typescript
// src/shared/constants/features.ts
export const FEATURES = {
  QR_EXPIRATION: process.env.VITE_ENABLE_QR_EXPIRATION === "true",
  QR_STATUS_POLLING: process.env.VITE_ENABLE_QR_STATUS_POLLING === "true",
} as const;
```

### Progressive Enhancement

1. **Phase 1**: Add countdown without API integration
2. **Phase 2**: Add QR status polling
3. **Phase 3**: Add visual warnings and expired state
4. **Phase 4**: Full integration with retry mechanisms

## 📊 API Requirements

### Backend Changes Needed

```typescript
// Order response should include:
interface OrderAPIResponse {
  // ... existing fields
  qr_expires_at: string; // ISO date string
  qr_is_expired: boolean;
  qr_status: 'active' | 'expired' | 'paid' | 'failed';
}

// New endpoint for QR status check:
GET /api/v1/orders/{orderId}/qr-status
GET /api/v1/food-court/orders/{orderId}/qr-status

Response:
{
  "qr_is_expired": boolean,
  "expires_at": string,
  "remaining_seconds": number,
  "order_status": "pending" | "paid" | "failed" | "cancelled"
}
```

## 🎨 UI/UX Enhancements

### Visual States

1. **Normal**: Green/blue countdown display
2. **Warning** (< 60s): Orange with pulse animation
3. **Critical** (< 30s): Red with stronger animation
4. **Expired**: Gray with renewal button

### User Actions

1. **Renewal**: Generate new QR code
2. **Retry**: Check payment status manually
3. **Cancel**: Return to order page
4. **Help**: Contact support

## 🧪 Testing Strategy

### Unit Tests

- CountdownTimer component behavior
- useQRStatus hook functionality
- Time utility functions
- Component prop handling

### Integration Tests

- QR expiration flow end-to-end
- API polling behavior
- State management updates
- Error handling scenarios

### E2E Tests

- Complete payment flows with expiration
- Browser compatibility
- Mobile responsiveness
- Accessibility compliance

## 🚀 Deployment Plan

### Environment Setup

```env
# .env.development
VITE_ENABLE_QR_EXPIRATION=true
VITE_ENABLE_QR_STATUS_POLLING=true
VITE_QR_POLLING_INTERVAL=5000
VITE_QR_WARNING_THRESHOLD=60

# .env.production
VITE_ENABLE_QR_EXPIRATION=false # Initially
VITE_ENABLE_QR_STATUS_POLLING=false # Initially
```

### Rollout Strategy

1. **Development**: Full features enabled for testing
2. **Staging**: Mirror production for final testing
3. **Production**: Gradual rollout
   - Week 1: Countdown display only
   - Week 2: Add status polling
   - Week 3: Full feature set
   - Week 4: Monitor and optimize

## 📈 Success Metrics

### Technical Metrics

- QR code load time < 2 seconds
- Countdown accuracy within ±1 second
- API polling reliability > 99%
- Error rate < 1%

### Business Metrics

- Payment completion rate increase > 10%
- Support tickets related to payments decrease > 30%
- User session duration on payment pages increase
- Mobile conversion rate improvement

## 🔍 Monitoring & Analytics

### Error Tracking

```typescript
// Add to existing error tracking
const trackQRExpiration = (event: string, data: any) => {
  analytics.track("QR Expiration Event", {
    event,
    orderId: data.orderId,
    orderType: data.orderType,
    timeRemaining: data.timeRemaining,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  });
};
```

### Performance Monitoring

- QR load time measurements
- Countdown timer accuracy tracking
- API response time monitoring
- Memory usage optimization

This integration plan leverages the existing codebase architecture while adding modern QR expiration capabilities with minimal disruption to current functionality.
