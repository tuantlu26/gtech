// Request types
export interface CreateOrderTicket {
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string; // YYYY-MM-DD format
  quantity: number;
  ticket_type?: string; // Optional ticket type like "One Way" or "Return"
}

export interface CreateOrderRequest {
  customer_name: string;
  customer_phone: string;
  customer_email?: string; // Optional email field
  tickets: CreateOrderTicket[];
  departure_place_id: number;
  arrival_place_id: number;
  departure_date: string;
}

// QR Status Response Types
export interface QRStatusResponse {
  orderId: string;
  isExpired: boolean;
  remainingTimeSeconds: number;
  expiresAt: string; // ISO date string
  orderStatus: "pending" | "paid" | "failed" | "cancelled";
  message?: string;
}

// Enhanced Order Detail Response with QR fields
export interface BookingOrderWithQR {
  id: string;
  order_number: string;
  external_order_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  payment_method: string;
  payment_status: string;
  status: string;
  total_amount: string;
  notes: string;
  created_at: string;
  tickets: OrderDetailTicket[];
  payment_response_data: VietQRPaymentResponse | null;
  external_response_data: ExternalOrderData | null;
  qr_code_expires_at: string; // ISO date string - when QR expires
  qr_remaining_time_seconds: number; // seconds remaining
  is_qr_expired: boolean; // whether QR is expired
}

// Location/Place types
export interface Place {
  id: number;
  parentId: number;
  type: string;
  name: string;
  tags: string;
  level: number;
  code: string;
}

// Fleet and Bus types
export interface Fleet {
  id: string;
  name: string;
  description: string;
  policy: string;
  created_at: string;
  updated_at: string;
}

export interface Bus {
  id: string;
  license_plate: string;
  brand: string;
  model: string;
  bus_type: string;
  seats: number;
  ticket_price: string;
  description: string;
  images: string | null;
  is_active: boolean;
  fleet_id: string;
  created_at: string;
  updated_at: string;
  fleet: Fleet;
}

// Bus Schedule types
export interface BusSchedule {
  id: string;
  bus_id: string;
  departure_place_id: number;
  departure_time: string;
  day_of_week: number;
  created_at: string;
  updated_at: string;
  bus: Bus;
  departure_place: Place;
}

// Bus Dropoff types
export interface BusDropoff {
  id: string;
  bus_schedule_id: string;
  arrival_place_id: number;
  location_name: string;
  duration_minutes: number;
  ticket_price: string;
  dropoff_order: number;
  created_at: string;
  updated_at: string;
  arrival_place: Place;
}

// Enhanced ticket type with all API data
export interface OrderTicket {
  id: string;
  ticket_number: string;
  order_id: string;
  bus_schedule_id: string;
  dropoff_id: string;
  price: string;
  ticket_type: string;
  departure_date: string; // YYYY-MM-DD
  departure_time: string; // HH:MM:SS
  created_at: string;
  updated_at: string;
  busSchedule: BusSchedule;
  busDropoff: BusDropoff;
  arrival_time: string; // HH:MM:SS
  arrival_date: string; // YYYY-MM-DD
}

export interface Order {
  id: string; // Order ID
  customer_name: string;
  customer_phone: string;
  customer_email?: string; // Optional email field
  total_amount: string;
  status: string;
  created_at: string;
  updated_at: string;
  tickets: OrderTicket[];
  order_number: string;
  external_response_data?: ExternalOrderData; // Optional external order data with detailed ticket information
  payment_status: "pending" | "paid" | "failed" | "refunded";
  departure_place?: Place;
  arrival_place?: Place;
  departure_date?: string;
}

// VietQR Payment Response (same as merchants)
export interface VietQRPaymentResponse {
  errorCode: string;
  errorDesc: string;
  vietQR: string;
  vietQRImage: string; // Base64 encoded image
  extraInfo1: string; // Account name
  extraInfo2: string; // Account number
  extraInfo3: string; // Order number/content
  extraInfo4: string; // Bank name
  expiresAt?: string; // NEW - ISO date string from backend
  qrTtlSeconds?: number; // NEW - Time to live in seconds
}

export interface CreateOrderResponse extends Order {
  payment_response_data?: VietQRPaymentResponse;
  qr_code_expires_at: string; // ISO date string - when QR expires
  qr_remaining_time_seconds: number; // seconds remaining
  is_qr_expired: boolean; // whether QR is expired
}

export interface GetOrderResponse extends Order {}

export interface OrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Enhanced types for order detail response with bus information

export interface ImageSizes {
  large: string;
  small: string;
  medium: string;
  original: string;
  thumbnail: string;
}

export interface BusImage {
  id: string;
  sizes: ImageSizes;
  uploadedAt: string;
  originalName: string;
}

export interface FleetDetail {
  id: string;
  name: string;
  description: string;
  phone_number: string;
  policy: string;
  images: BusImage[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusDetail {
  id: string;
  license_plate: string;
  brand: string;
  model: string;
  bus_type: string;
  seats: number;
  description: string;
  images: BusImage[];
  is_active: boolean;
  fleet_id: string;
  created_at: string;
  updated_at: string;
  fleet: FleetDetail;
}

export interface BusScheduleDetail {
  id: string;
  bus_id: string;
  departure_place_id: number;
  departure_time: string;
  arrival_time: string | null;
  days_of_week: number[];
  price: string | null;
  available_seats: number;
  status: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  bus: BusDetail;
  departure_place: Place;
}

export interface DropoffDetail {
  id: string;
  bus_schedule_id: string;
  arrival_place_id: number;
  location_name: string;
  duration_minutes: number;
  ticket_price: number;
  dropoff_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  arrival_place: Place;
}

export interface ExternalTicketDetail {
  id: string;
  ticket_number: string;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  departure_time: string;
  price: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  status: string;
  sale_channel: string;
  external_order_id: string;
  notes: string | null;
  issued_by_employee_id: string | null;
  issued_by_fleet_id: string | null;
  created_at: string;
  updated_at: string;
  bus_schedule: BusScheduleDetail;
  dropoff: DropoffDetail;
}

export interface ExternalOrderData {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  issued_by_employee_id: string | null;
  issued_by_fleet_id: string | null;
  issued_by_system: string;
  external_system_name: string | null;
  tickets: ExternalTicketDetail[];
}

export interface OrderDetailTicket {
  id: string;
  ticket_number: string;
  external_ticket_id: string | null;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  quantity: number;
  price: string;
  status: string;
  departure_location: string | null;
  arrival_location: string | null;
  departure_time: string | null;
  arrival_time: string | null;
  seat_number: string | null;
  ticket_type: string;
}

export interface OrderDetailResponse {
  id: string;
  order_number: string;
  external_order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  departure_place: Place;
  arrival_place: Place;
  departure_date: string;
  payment_method: string;
  payment_status: string;
  status: string;
  total_amount: string;
  notes: string;
  created_at: string;
  tickets: OrderDetailTicket[];
  payment_response_data: VietQRPaymentResponse | null;
  external_response_data: ExternalOrderData | null;
  qr_code_expires_at: string; // QR expiry date (ISO string)
  qr_remaining_time_seconds: number; // remaining time in seconds
  is_qr_expired: boolean; // QR expiry status
}
