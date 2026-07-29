// Constants để định nghĩa tất cả các route paths trong ứng dụng
// Sử dụng centralized constants để tránh hardcode và dễ maintain

export const ROUTES = {
  // Authentication routes
  LOGIN: '/login',

  // Main management routes
  USER_MANAGEMENT: '/user-management',
  USER_DETAIL: '/user-management/$userId',

  // Order management routes
  TICKET_ORDER: '/ticket-order',
  TICKET_ORDER_DETAIL: '/ticket-order/$orderId',
  FOODCOURT_ORDER: '/foodcourt-order',
  FOODCOURT_ORDER_DETAIL: '/foodcourt-order/$orderId',

  // Foodcourt management routes
  FOODCOURT_TABLES: '/foodcourt-tables',

  // Merchant management routes
  MERCHANT_MANAGEMENT: '/merchant-management',
  MERCHANT_MANAGEMENT_DETAIL: '/merchant-management/$merchantId',
  MERCHANT_MANAGEMENT_CREATE: '/merchant-management/create',
  MERCHANT_MANAGEMENT_EDIT: '/merchant-management/edit/$merchantId',
} as const;

// Type helper để đảm bảo type safety khi sử dụng routes
export type RouteKeys = keyof typeof ROUTES;
export type RoutePaths = (typeof ROUTES)[RouteKeys];
