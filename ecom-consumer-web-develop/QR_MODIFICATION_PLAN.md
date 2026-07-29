# QR Code Expiration - Kế Hoạch Sửa Đổi Chi Tiết

## 🎯 **TỔNG QUAN**

Kế hoạch này sẽ tích hợp tính năng countdown timer và expiration handling vào flow thanh toán QR hiện tại của SIEU Booking App, tận dụng tối đa codebase có sẵn.

---

## 📋 **PHÂN TÍCH VẤN ĐỀ HIỆN TẠI**

### **🚌 Bus Booking Payment:**

- ✅ **Có sẵn:** `usePaymentVerification` hook với auto polling
- ✅ **Có sẵn:** `TicketQRBox` component hiển thị QR
- ❌ **Thiếu:** Countdown timer thực tế
- ❌ **Thiếu:** Visual warning khi sắp hết hạn
- ❌ **Thiếu:** Xử lý khi QR expired

### **🍽️ Merchant Food Court Payment:**

- ✅ **Có sẵn:** `formatCountdown` function
- ✅ **Có sẵn:** `VietQRPopup` component
- ✅ **Có sẵn:** Countdown logic trong `check-payment-status.tsx`
- ❌ **Thiếu:** Integration countdown vào QR display
- ❌ **Thiếu:** Visual warnings và animations

---

## 🔧 **CÁC FILE CẦN SỬA ĐỔI**

### **1. SHARED COMPONENTS (Tạo mới)**

#### `src/shared/components/CountdownTimer.tsx`

```typescript
interface CountdownTimerProps {
  expiresAt: Date;
  onExpire: () => void;
  onTick?: (remainingSeconds: number) => void;
  warningThreshold?: number; // default: 60 seconds
  criticalThreshold?: number; // default: 30 seconds
  className?: string;
  showIcon?: boolean;
}
```

**Tính năng:**

- Real-time countdown với format MM:SS
- Visual states: normal (blue), warning (orange), critical (red)
- Pulse animation khi < 30s
- Auto call onExpire khi hết thời gian

#### `src/shared/hooks/useQRStatus.ts`

```typescript
interface UseQRStatusOptions {
  orderId: string;
  orderType: "bus" | "food";
  expiresAt?: Date;
  pollingInterval?: number; // default: 5000ms
  enabled?: boolean;
}

interface QRStatusResult {
  isExpired: boolean;
  timeRemaining: number; // seconds
  status: "active" | "expired" | "paid" | "failed";
  shouldPoll: boolean;
}
```

**Logic:**

- Kết hợp local countdown + API polling
- Stop polling khi expired hoặc paid
- Fallback to local calculation nếu API fail

#### `src/shared/utils/timeUtils.ts`

```typescript
// Extend existing utils
export const formatTimeRemaining = (seconds: number): string;
export const getExpiryWarningLevel = (seconds: number): 'normal' | 'warning' | 'critical' | 'expired';
export const formatExpiryDateTime = (date: Date): string;
export const calculateDefaultExpiry = (minutes: number = 10): Date;
```

### **2. COMPONENT MODIFICATIONS (Sửa đổi)**

#### `src/components/ticket/TicketQRBox.tsx`

**Thay đổi interface:**

```typescript
interface TicketQRBoxProps {
  // ... existing props
  expiresAt?: Date; // NEW - Replace static expiryText
  isExpired?: boolean; // NEW
  onExpired?: () => void; // NEW
  onRenewQR?: () => void; // NEW - Show renew button when expired
}
```

**UI Changes:**

- Replace static expiry text với `<CountdownTimer />`
- Add warning states với màu sắc khác nhau
- Add expired overlay với retry button
- Maintain existing layout và styling

#### `src/components/merchants-order-confirmation/VietQRPopup.tsx`

**Thay đổi interface:**

```typescript
interface VietQRPopupProps {
  // ... existing props
  expiresAt?: Date; // NEW - Instead of expiryText string
  isExpired?: boolean; // NEW
  onExpired?: () => void; // NEW
  onRenewQR?: () => void; // NEW
}
```

**UI Changes:**

- Integrate CountdownTimer vào existing layout
- Maintain current styling nhưng add dynamic states
- Add expired state handling

### **3. HOOK ENHANCEMENTS (Sửa đổi)**

#### `src/features/booking/hooks/usePaymentVerification.ts`

**Extend existing hook:**

```typescript
interface UsePaymentVerificationOptions {
  // ... existing options
  qrExpiresAt?: Date; // NEW
  enableQRStatusCheck?: boolean; // NEW - default: true
}

// Add new return values:
interface PaymentVerificationResult {
  // ... existing returns
  qrStatus: QRStatusResult; // NEW
  isQRExpired: boolean; // NEW
  timeUntilQRExpiry: number; // NEW (seconds)
}
```

### **4. STORE UPDATES (Sửa đổi)**

#### `src/stores/vietqrStore.ts`

**Add expiry fields:**

```typescript
interface VietQRStoreData {
  vietQRData: VietQRPaymentResponse | null;
  orderId: string | null;
  orderNumber: string | null;
  totalAmount: number | null;
  expiresAt: Date | null; // NEW
  isExpired: boolean; // NEW
}

// Add new actions
interface VietQRStore extends VietQRStoreData {
  setVietQRData: (data: VietQRSetData) => void;
  setExpiry: (expiresAt: Date) => void; // NEW
  checkExpiration: () => boolean; // NEW
  clearVietQRData: () => void;
  hasVietQRData: () => boolean;
}
```

### **5. API TYPE UPDATES (Sửa đổi)**

#### `src/api/orders/orders.types.ts` & `src/api/merchants/orders.types.ts`

```typescript
// Extend existing interfaces
export interface VietQRPaymentResponse {
  // ... existing fields
  expiresAt?: string; // NEW - ISO date string from backend
  qrTtlSeconds?: number; // NEW - Time to live in seconds
}

export interface OrderDetailResponse {
  // ... existing fields
  qr_expires_at?: string; // NEW
  qr_is_expired?: boolean; // NEW
}
```

### **6. PAGE UPDATES (Sửa đổi)**

#### `src/routes/booking/payment-info.tsx`

**Changes:**

```typescript
// Calculate QR expiry from VietQR data or default
const qrExpiresAt = useMemo(() => {
  if (vietQRStore.vietQRData?.expiresAt) {
    return new Date(vietQRStore.vietQRData.expiresAt);
  }
  // Default: 10 minutes from now
  return new Date(Date.now() + 10 * 60 * 1000);
}, [vietQRStore.vietQRData]);

// Handle QR expiration
const handleQRExpired = useCallback(() => {
  // Redirect back to checkout để tạo order mới
  navigate({ to: "/booking/checkout" });
}, [navigate]);

// Update TicketQRBox props
<TicketQRBox
  // ... existing props
  expiresAt={qrExpiresAt}
  isExpired={qrStatus?.isExpired}
  onExpired={handleQRExpired}
  onRenewQR={handleQRExpired}
/>
```

#### `src/routes/booking/payment-verification.tsx`

**Changes:**

```typescript
// Use enhanced payment verification
const {
  // ... existing returns
  qrStatus,
  isQRExpired,
  timeUntilQRExpiry,
} = usePaymentVerification(orderId, {
  // ... existing options
  qrExpiresAt: bankInfo?.expiresAt,
  enableQRStatusCheck: true,
});

// Update TicketQRBox props tương tự như payment-info
```

#### `src/routes/merchants/qr-payment.tsx`

**Changes:**

```typescript
// Replace setTimeout logic với useQRStatus hook
const { isExpired, timeRemaining, status } = useQRStatus({
  orderId: vietQRStore.orderId!,
  orderType: 'food',
  expiresAt: expiry ? new Date(expiry) : undefined,
  enabled: !!vietQRData
});

// Handle expiration
const handleQRExpired = useCallback(() => {
  navigate({
    to: "/merchants",
    search: { qr: qr ?? undefined },
    state: {
      message: 'QR code đã hết hạn. Vui lòng tạo đơn hàng mới.'
    }
  });
}, [navigate, qr]);

// Update VietQRPopup props
<VietQRPopup
  // ... existing props
  expiresAt={expiry ? new Date(expiry) : undefined}
  isExpired={isExpired}
  onExpired={handleQRExpired}
  onRenewQR={() => navigate({ to: "/merchants" })}
/>
```

#### `src/routes/merchants/check-payment-status.tsx`

**Changes:**

```typescript
// Replace local countdown state với CountdownTimer component
// Remove existing countdown logic:
// - formatCountdown function (move to shared utils)
// - local useState and useEffect
// - setCountdown calls

// Add unified timer:
<CountdownTimer
  expiresAt={new Date(expiry)}
  onExpire={() => {
    navigate({
      to: "/merchants",
      search: { qr: qr ?? undefined }
    });
  }}
  onTick={(seconds) => {
    // Optional: update any dependent state
  }}
  warningThreshold={60}
  criticalThreshold={30}
  className="text-center font-bold"
  showIcon={true}
/>
```

---

## 🎨 **UI/UX DESIGN SPECIFICATIONS**

### **Countdown Timer States:**

1. **Normal (>60s):** `text-blue-600` - "05:30"
2. **Warning (30-60s):** `text-orange-500` - "00:45" với subtle pulse
3. **Critical (<30s):** `text-red-500` - "00:15" với strong pulse animation
4. **Expired:** `text-gray-500` - "Đã hết hạn" với renewal button

### **Visual Indicators:**

```css
.countdown-normal {
  @apply text-blue-600 font-bold;
}
.countdown-warning {
  @apply text-orange-500 font-bold animate-pulse;
}
.countdown-critical {
  @apply text-red-500 font-bold animate-pulse;
}
.countdown-expired {
  @apply text-gray-500 font-bold;
}

.qr-expired-overlay {
  @apply absolute inset-0 bg-black/50 flex items-center justify-center rounded-2xl;
}
```

### **Expired State Actions:**

```typescript
// Expired QR overlay
<div className="qr-expired-overlay">
  <div className="bg-white rounded-lg p-6 text-center max-w-sm mx-4">
    <div className="text-red-500 text-4xl mb-2">⏰</div>
    <h3 className="text-lg font-bold text-gray-800 mb-2">
      QR code đã hết hạn
    </h3>
    <p className="text-gray-600 text-sm mb-4">
      Mã QR thanh toán đã hết hiệu lực. Vui lòng tạo đơn hàng mới.
    </p>
    <div className="space-y-2">
      <button onClick={onRenewQR} className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg">
        Tạo đơn hàng mới
      </button>
      <button onClick={onClose} className="w-full bg-gray-500 text-white py-2 px-4 rounded-lg">
        Đóng
      </button>
    </div>
  </div>
</div>
```

---

## 🧪 **TESTING CHECKLIST**

### **Unit Tests:**

- [ ] CountdownTimer component với tất cả states
- [ ] useQRStatus hook với different scenarios
- [ ] Time utilities accuracy
- [ ] Component prop handling và edge cases

### **Integration Tests:**

- [ ] QR expiration flow trong bus booking
- [ ] QR expiration flow trong merchant payment
- [ ] API polling behavior và error handling
- [ ] State synchronization giữa components

### **E2E Tests:**

- [ ] Complete payment flow với QR expiration
- [ ] User interaction với expired QR
- [ ] Mobile responsiveness
- [ ] Cross-browser compatibility

---

## 📅 **IMPLEMENTATION TIMELINE**

### **Week 1: Foundation**

- [ ] Tạo CountdownTimer component
- [ ] Tạo useQRStatus hook
- [ ] Tạo time utilities
- [ ] Update TypeScript interfaces

### **Week 2: Component Integration**

- [ ] Update TicketQRBox với countdown
- [ ] Update VietQRPopup với countdown
- [ ] Update VietQR store với expiry fields
- [ ] Enhance usePaymentVerification hook

### **Week 3: Page Integration**

- [ ] Update bus booking pages
- [ ] Update merchant payment pages
- [ ] Add error handling và fallbacks
- [ ] Testing và bug fixes

### **Week 4: Polish & Deploy**

- [ ] Final testing và optimization
- [ ] Documentation updates
- [ ] Feature flag setup
- [ ] Gradual rollout to production

---

## ⚠️ **RISKS & MITIGATION**

### **Technical Risks:**

1. **Timer accuracy:** Mitigate bằng server-side validation
2. **Memory leaks:** Proper cleanup trong useEffect
3. **API polling load:** Smart polling với exponential backoff
4. **State synchronization:** Centralized store management

### **UX Risks:**

1. **User confusion:** Clear messaging và visual cues
2. **Accidental expiration:** Warning thresholds và notifications
3. **Mobile performance:** Optimized components và lazy loading

### **Mitigation Strategy:**

- Feature flags để gradual rollout
- Comprehensive testing trước production
- Monitoring và analytics cho quick issue detection
- Fallback UI khi có errors

---

## ✅ **ACCEPTANCE CRITERIA**

### **Functional Requirements:**

- [ ] Countdown timer hiển thị chính xác thời gian còn lại
- [ ] Visual warnings khi QR sắp hết hạn (60s và 30s)
- [ ] Expired state với options để renew hoặc cancel
- [ ] Maintain existing payment polling functionality
- [ ] Backward compatibility với existing flows

### **Performance Requirements:**

- [ ] Timer accuracy within ±1 second
- [ ] Component render time < 100ms
- [ ] Memory usage stable over time
- [ ] API polling không impact performance

### **UX Requirements:**

- [ ] Smooth animations và transitions
- [ ] Clear user messaging tại mọi states
- [ ] Accessible cho screen readers
- [ ] Mobile-friendly responsive design

Kế hoạch này đảm bảo tính năng QR expiration được tích hợp một cách mượt mà vào codebase hiện tại mà không làm gián đoạn functionality có sẵn.
