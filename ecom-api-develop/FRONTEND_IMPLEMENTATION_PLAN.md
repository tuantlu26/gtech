# Frontend Implementation Plan: QR Code Expiration

## 📋 Overview

This document outlines the complete frontend implementation plan for integrating QR code expiration functionality with the SIEU Booking API. The plan covers user experience design, technical architecture, component structure, and implementation strategy.

## 🎯 Objectives

### Primary Goals
1. **Real-time QR Code Display** with countdown timer
2. **Seamless Payment Experience** with clear status feedback
3. **Graceful Expiration Handling** with user-friendly messaging
4. **Responsive Design** across all devices
5. **Robust Error Handling** for various scenarios

### Success Metrics
- Payment completion rate improvement
- Reduced user confusion about QR status
- Lower support ticket volume related to payments
- Improved user satisfaction scores

## 🏗️ Technical Architecture

### Technology Stack Recommendations

#### Framework Options
```typescript
// Option 1: React with TypeScript (Recommended)
- React 18+ with hooks
- TypeScript for type safety
- Zustand or Redux Toolkit for state management
- React Query for API calls and caching

// Option 2: Vue.js 3 with TypeScript
- Vue 3 Composition API
- Pinia for state management
- VueUse for composables

// Option 3: Angular 15+
- Angular with RxJS
- NgRx for state management
```

#### Core Dependencies
```json
{
  "dependencies": {
    "axios": "^1.x", // HTTP client
    "date-fns": "^2.x", // Date/time utilities
    "react-query": "^4.x", // Data fetching (React)
    "zustand": "^4.x", // State management (React)
    "qrcode": "^1.x", // QR code generation/display
    "react-countdown": "^2.x" // Countdown timer component
  }
}
```

## 🧩 Component Architecture

### Component Hierarchy
```
App
├── OrderPage
│   ├── OrderSummary
│   ├── PaymentSection
│   │   ├── QRCodeDisplay ⭐
│   │   ├── CountdownTimer ⭐
│   │   ├── PaymentStatus ⭐
│   │   └── PaymentActions ⭐
│   └── OrderDetails
├── Shared Components
│   ├── LoadingSpinner
│   ├── ErrorBoundary
│   ├── NotificationToast
│   └── ConfirmationModal
└── Utils
    ├── qrCodeUtils
    ├── timeUtils
    └── apiClient
```

### Core Components Detail

#### 1. QRCodeDisplay Component
```typescript
interface QRCodeDisplayProps {
  orderData: OrderData;
  onExpired: () => void;
  onPaymentComplete: () => void;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  orderData,
  onExpired,
  onPaymentComplete
}) => {
  // Component implementation
};
```

#### 2. CountdownTimer Component
```typescript
interface CountdownTimerProps {
  expiresAt: Date;
  onExpire: () => void;
  onTick?: (remainingSeconds: number) => void;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  expiresAt,
  onExpire,
  onTick
}) => {
  // Timer implementation with visual indicators
};
```

#### 3. PaymentStatus Component
```typescript
interface PaymentStatusProps {
  status: 'pending' | 'processing' | 'completed' | 'expired' | 'failed';
  orderType: 'bus' | 'food';
  onRetry?: () => void;
}

const PaymentStatus: React.FC<PaymentStatusProps> = ({
  status,
  orderType,
  onRetry
}) => {
  // Status display with appropriate actions
};
```

## 📱 User Experience Flow

### 1. Order Creation & QR Display
```mermaid
graph TD
    A[User Creates Order] --> B[API Returns Order with QR Data]
    B --> C[Display QR Code]
    C --> D[Start Countdown Timer]
    D --> E[Begin Status Polling]
    E --> F{QR Status Check}
    F -->|Valid| G[Continue Monitoring]
    F -->|Expired| H[Show Expiration Message]
    F -->|Paid| I[Redirect to Success]
    G --> E
    H --> J[Offer New Order Option]
```

### 2. Payment Flow States
```typescript
type PaymentState =
  | 'initializing'    // Loading QR code
  | 'active'          // QR code displayed, waiting for payment
  | 'processing'      // Payment detected, processing
  | 'completed'       // Payment successful
  | 'expired'         // QR code expired
  | 'failed'          // Payment failed
  | 'cancelled';      // User cancelled

interface PaymentFlow {
  state: PaymentState;
  timeRemaining: number;
  errorMessage?: string;
  retryCount: number;
}
```

## 🔄 API Integration Strategy

### 1. QR Status Polling
```typescript
// Custom hook for QR status monitoring
const useQRStatus = (orderId: string, orderType: 'bus' | 'food') => {
  const [status, setStatus] = useState<QRStatus>();
  const [isPolling, setIsPolling] = useState(true);

  useEffect(() => {
    if (!isPolling) return;

    const poll = async () => {
      try {
        const endpoint = orderType === 'bus'
          ? `/api/v1/orders/${orderId}/qr-status`
          : `/api/v1/food-court/orders/${orderId}/qr-status`;

        const response = await apiClient.get(endpoint);
        setStatus(response.data);

        // Stop polling if expired or completed
        if (response.data.isExpired || response.data.orderStatus !== 'pending') {
          setIsPolling(false);
        }
      } catch (error) {
        console.error('QR status poll failed:', error);
      }
    };

    const interval = setInterval(poll, 5000); // Poll every 5 seconds
    poll(); // Initial poll

    return () => clearInterval(interval);
  }, [orderId, orderType, isPolling]);

  return { status, isPolling, stopPolling: () => setIsPolling(false) };
};
```

### 2. Error Handling Strategy
```typescript
interface ApiError {
  code: string;
  message: string;
  details?: any;
}

const errorMessages = {
  'QR_EXPIRED': 'Your QR code has expired. Please create a new order.',
  'ORDER_NOT_FOUND': 'Order not found. Please check your order details.',
  'NETWORK_ERROR': 'Connection issue. Please check your internet.',
  'SERVER_ERROR': 'Service temporarily unavailable. Please try again.',
};

const handleApiError = (error: ApiError): string => {
  return errorMessages[error.code] || 'An unexpected error occurred.';
};
```

## 🎨 UI/UX Design Specifications

### 1. QR Code Display Design
```css
.qr-container {
  /* Modern card design */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  text-align: center;
  position: relative;
}

.qr-code {
  /* QR code styling */
  background: white;
  padding: 16px;
  border-radius: 12px;
  margin: 16px auto;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.countdown-timer {
  /* Timer styling */
  font-size: 24px;
  font-weight: bold;
  color: white;
  margin-top: 16px;
}

.countdown-warning {
  /* Warning state when < 30 seconds */
  color: #ff6b6b;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
```

### 2. Status Indicators
```typescript
const StatusIndicator = ({ status, timeRemaining }) => {
  const getStatusConfig = (status: PaymentState, timeRemaining: number) => {
    switch (status) {
      case 'active':
        return {
          color: timeRemaining > 30 ? '#4CAF50' : '#FF9800',
          icon: '⏰',
          message: `${timeRemaining}s remaining`
        };
      case 'expired':
        return {
          color: '#F44336',
          icon: '⌛',
          message: 'QR code expired'
        };
      case 'completed':
        return {
          color: '#4CAF50',
          icon: '✅',
          message: 'Payment successful!'
        };
      default:
        return {
          color: '#2196F3',
          icon: '🔄',
          message: 'Processing...'
        };
    }
  };

  // Component render logic
};
```

### 3. Responsive Design Breakpoints
```css
/* Mobile First Approach */
.payment-container {
  padding: 16px;
}

@media (min-width: 768px) {
  .payment-container {
    padding: 24px;
    max-width: 480px;
    margin: 0 auto;
  }
}

@media (min-width: 1024px) {
  .payment-container {
    max-width: 600px;
  }
}
```

## 🔍 State Management Strategy

### 1. Payment State Management (Zustand Example)
```typescript
interface PaymentStore {
  // State
  currentOrder: OrderData | null;
  paymentState: PaymentState;
  qrStatus: QRStatus | null;
  timeRemaining: number;
  errorMessage: string | null;

  // Actions
  setOrder: (order: OrderData) => void;
  updatePaymentState: (state: PaymentState) => void;
  updateQRStatus: (status: QRStatus) => void;
  updateTimeRemaining: (seconds: number) => void;
  setError: (message: string | null) => void;
  resetPayment: () => void;
}

const usePaymentStore = create<PaymentStore>((set) => ({
  // Initial state
  currentOrder: null,
  paymentState: 'initializing',
  qrStatus: null,
  timeRemaining: 0,
  errorMessage: null,

  // Actions
  setOrder: (order) => set({ currentOrder: order }),
  updatePaymentState: (state) => set({ paymentState: state }),
  updateQRStatus: (status) => set({ qrStatus: status }),
  updateTimeRemaining: (seconds) => set({ timeRemaining: seconds }),
  setError: (message) => set({ errorMessage: message }),
  resetPayment: () => set({
    currentOrder: null,
    paymentState: 'initializing',
    qrStatus: null,
    timeRemaining: 0,
    errorMessage: null
  })
}));
```

### 2. API Cache Management
```typescript
// React Query configuration for QR status
const useQRStatusQuery = (orderId: string, enabled: boolean) => {
  return useQuery({
    queryKey: ['qr-status', orderId],
    queryFn: () => fetchQRStatus(orderId),
    enabled,
    refetchInterval: 5000, // Poll every 5 seconds
    refetchIntervalInBackground: false,
    staleTime: 0, // Always refetch
    cacheTime: 0, // Don't cache results
  });
};
```

## ⚡ Performance Optimization

### 1. Lazy Loading & Code Splitting
```typescript
// Lazy load payment components
const QRCodeDisplay = lazy(() => import('./components/QRCodeDisplay'));
const PaymentStatus = lazy(() => import('./components/PaymentStatus'));

// Route-based code splitting
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
```

### 2. Memory Management
```typescript
const useQRPolling = (orderId: string) => {
  const intervalRef = useRef<NodeJS.Timeout>();

  const startPolling = useCallback(() => {
    intervalRef.current = setInterval(checkQRStatus, 5000);
  }, []);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling(); // Cleanup on unmount
  }, [stopPolling]);

  return { startPolling, stopPolling };
};
```

### 3. Bundle Optimization
```javascript
// Webpack configuration
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
        qrcode: {
          test: /[\\/]node_modules[\\/](qrcode|react-countdown)[\\/]/,
          name: 'qr-libs',
          chunks: 'all',
        }
      }
    }
  }
};
```

## 🧪 Testing Strategy

### 1. Unit Testing (Jest + React Testing Library)
```typescript
describe('QRCodeDisplay', () => {
  it('should display countdown timer', () => {
    const expiresAt = new Date(Date.now() + 120000); // 2 minutes from now
    render(<QRCodeDisplay orderData={mockOrder} expiresAt={expiresAt} />);

    expect(screen.getByText(/remaining/i)).toBeInTheDocument();
  });

  it('should call onExpired when timer reaches zero', async () => {
    const onExpired = jest.fn();
    const expiresAt = new Date(Date.now() + 1000); // 1 second from now

    render(<QRCodeDisplay orderData={mockOrder} expiresAt={expiresAt} onExpired={onExpired} />);

    await waitFor(() => expect(onExpired).toHaveBeenCalled(), { timeout: 2000 });
  });
});
```

### 2. Integration Testing
```typescript
describe('Payment Flow Integration', () => {
  it('should handle complete payment flow', async () => {
    // Mock API responses
    mockAPI.get('/api/v1/orders/123/qr-status')
      .mockResolvedValueOnce({ data: { isExpired: false, remainingTimeSeconds: 60 }})
      .mockResolvedValueOnce({ data: { isExpired: false, remainingTimeSeconds: 30 }})
      .mockResolvedValueOnce({ data: { isExpired: true, orderStatus: 'failed' }});

    render(<PaymentPage orderId="123" />);

    // Verify initial state
    expect(screen.getByText(/qr code/i)).toBeInTheDocument();

    // Wait for expiration
    await waitFor(() => {
      expect(screen.getByText(/expired/i)).toBeInTheDocument();
    });
  });
});
```

### 3. E2E Testing (Cypress/Playwright)
```typescript
describe('QR Payment E2E', () => {
  it('should complete payment flow', () => {
    cy.visit('/order/123');

    // Verify QR code is displayed
    cy.get('[data-testid="qr-code"]').should('be.visible');
    cy.get('[data-testid="countdown-timer"]').should('contain', 'remaining');

    // Simulate payment completion
    cy.intercept('GET', '/api/v1/orders/123/qr-status', {
      body: { orderStatus: 'completed', isExpired: false }
    });

    // Verify success state
    cy.get('[data-testid="payment-success"]').should('be.visible');
  });
});
```

## 🚀 Implementation Timeline

### Phase 1: Core Components (Week 1-2)
- [ ] Setup project structure and dependencies
- [ ] Implement QRCodeDisplay component
- [ ] Create CountdownTimer component
- [ ] Build PaymentStatus component
- [ ] Setup basic state management

### Phase 2: API Integration (Week 2-3)
- [ ] Implement QR status polling
- [ ] Create error handling system
- [ ] Setup API client configuration
- [ ] Implement retry mechanisms
- [ ] Add loading states

### Phase 3: UX Enhancement (Week 3-4)
- [ ] Design responsive layouts
- [ ] Implement animations and transitions
- [ ] Add accessibility features
- [ ] Create notification system
- [ ] Optimize for mobile devices

### Phase 4: Testing & Polish (Week 4-5)
- [ ] Write unit tests for all components
- [ ] Create integration tests
- [ ] Setup E2E test suite
- [ ] Performance optimization
- [ ] Cross-browser testing

### Phase 5: Deployment & Monitoring (Week 5-6)
- [ ] Setup CI/CD pipeline
- [ ] Configure error monitoring
- [ ] Deploy to staging environment
- [ ] User acceptance testing
- [ ] Production deployment

## 📊 Monitoring & Analytics

### 1. Error Tracking
```typescript
// Error boundary for QR components
class QRPaymentErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to monitoring service
    errorTracker.captureException(error, {
      component: 'QRPayment',
      orderId: this.props.orderId,
      userAgent: navigator.userAgent,
      ...errorInfo
    });
  }
}
```

### 2. User Analytics
```typescript
// Track user interactions
const trackQREvent = (event: string, data: any) => {
  analytics.track('QR Payment Event', {
    event,
    orderId: data.orderId,
    orderType: data.orderType,
    timeRemaining: data.timeRemaining,
    timestamp: new Date().toISOString()
  });
};

// Usage examples
trackQREvent('qr_displayed', { orderId, orderType });
trackQREvent('qr_expired', { orderId, orderType, timeRemaining });
trackQREvent('payment_completed', { orderId, orderType });
```

### 3. Performance Metrics
```typescript
// Performance monitoring
const measureQRLoadTime = () => {
  performance.mark('qr-load-start');

  // After QR code is displayed
  performance.mark('qr-load-end');
  performance.measure('qr-load-time', 'qr-load-start', 'qr-load-end');

  const measure = performance.getEntriesByName('qr-load-time')[0];
  analytics.track('QR Load Performance', {
    loadTime: measure.duration,
    orderId: currentOrder.id
  });
};
```

## 🔧 Configuration & Environment

### 1. Environment Configuration
```typescript
// config/environment.ts
export const config = {
  api: {
    baseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000',
    timeout: 10000,
  },
  qr: {
    pollInterval: 5000, // 5 seconds
    maxRetries: 3,
    expirationWarningThreshold: 30, // seconds
  },
  ui: {
    showDebugInfo: process.env.NODE_ENV === 'development',
    enableAnimations: true,
  }
};
```

### 2. Feature Flags
```typescript
// Feature flag system for gradual rollout
const useFeatureFlag = (flag: string) => {
  const flags = {
    'qr-expiration-v2': true,
    'enhanced-countdown': false,
    'payment-analytics': true,
  };

  return flags[flag] || false;
};
```

## 📚 Documentation Requirements

### 1. Component Documentation
- [ ] Storybook setup for component library
- [ ] Props interface documentation
- [ ] Usage examples for each component
- [ ] Accessibility guidelines

### 2. Integration Guide
- [ ] API integration examples
- [ ] Error handling patterns
- [ ] State management guide
- [ ] Testing best practices

### 3. Deployment Guide
- [ ] Build configuration
- [ ] Environment setup
- [ ] Monitoring configuration
- [ ] Troubleshooting guide

## 🎉 Success Criteria

### Technical Metrics
- [ ] **Performance**: QR code loads within 2 seconds
- [ ] **Reliability**: 99.9% uptime for QR status polling
- [ ] **Accuracy**: Timer accuracy within 1 second
- [ ] **Compatibility**: Works on all modern browsers
- [ ] **Accessibility**: WCAG 2.1 AA compliance

### Business Metrics
- [ ] **Conversion**: 15% improvement in payment completion rate
- [ ] **User Experience**: 90%+ satisfaction score
- [ ] **Support**: 50% reduction in payment-related tickets
- [ ] **Performance**: Page load time under 3 seconds
- [ ] **Mobile**: 95%+ mobile compatibility score

---

## 🤝 Team Collaboration

### Roles & Responsibilities
- **Frontend Lead**: Architecture and technical decisions
- **UI/UX Designer**: User experience and visual design
- **QA Engineer**: Testing strategy and execution
- **DevOps Engineer**: Deployment and monitoring setup
- **Product Manager**: Requirements and acceptance criteria

### Communication Plan
- **Daily Standups**: Progress updates and blockers
- **Weekly Reviews**: Demo and feedback sessions
- **Sprint Planning**: Feature prioritization and estimates
- **Retrospectives**: Process improvement discussions

This implementation plan provides a comprehensive roadmap for delivering a robust, user-friendly QR code expiration feature that enhances the payment experience while maintaining high technical standards.