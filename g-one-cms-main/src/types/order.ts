// Image type definitions
export interface ImageSizes {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
}

export interface Image {
  id: string;
  originalName: string;
  sizes: ImageSizes;
  uploadedAt: string;
}

// Fleet type definitions
export interface Fleet {
  id: string;
  name: string;
  description: string;
  phone_number: string;
  policy: string;
  images: Image[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Bus type definitions
export interface Bus {
  id: string;
  license_plate: string;
  brand: string;
  model: string;
  bus_type: string;
  seats: number;
  description: string;
  images: Image[] | null;
  is_active: boolean;
  fleet: Fleet;
  fleet_id: string;
  created_at: string;
  updated_at: string;
}

// Place interface
export interface Place {
  id: number;
  parentId: number;
  type: string;
  name: string;
  tags: string;
  level: number;
  code: string;
}

// BusSchedule type definitions
export interface BusSchedule {
  id: string;
  bus_id: string;
  departure_place_id: number;
  departure_time: string;
  arrival_time: string | null;
  days_of_week: number[];
  price: number | null;
  available_seats: number;
  status: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  bus: Bus;
  departure_place: Place;
}

// BusDropoff type definitions
export interface BusDropoff {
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

// External Ticket (from external API response)
export interface ExternalTicket {
  id: string;
  ticket_number: string;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  departure_time: string;
  price: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  status: string;
  sale_channel: string;
  external_order_id: string;
  notes: string | null;
  issued_by_employee_id: string | null;
  issued_by_fleet_id: string | null;
  created_at: string;
  updated_at: string;
  bus_schedule: BusSchedule;
  dropoff: BusDropoff;
}

// Bus Order Ticket (internal)
export interface BusOrderTicket {
  id: string;
  bus_order_id: string;
  ticket_number: string;
  external_ticket_id: string | null;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  quantity: number;
  price: string;
  status: string;
  ticket_type: 'One Way' | 'Return';
  departure_location: string | null;
  arrival_location: string | null;
  departure_time: string | null;
  arrival_time: string | null;
  seat_number: string | null;
  external_ticket_data: unknown;
  created_at: string;
  updated_at: string;
}

// Payment Response Data
export interface PaymentResponseData {
  errorCode: string;
  errorDesc: string;
  vietQR: string;
  vietQRImage: string;
  extraInfo1: string;
  extraInfo2: string;
  extraInfo3: string;
  extraInfo4: string;
}

// External Order Response Data
export interface ExternalOrderResponseData {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  issued_by_employee_id: string | null;
  issued_by_fleet_id: string | null;
  issued_by_system: string;
  external_system_name: string | null;
  tickets: ExternalTicket[];
}

// Raw Order Data
export interface RawOrderData {
  id: string;
  order_number: string;
  external_order_id: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  payment_method: string;
  payment_status: string;
  status: string;
  total_amount: string;
  notes: string;
  external_response_data: ExternalOrderResponseData;
  payment_response_data: PaymentResponseData;
  customer_id: string;
  created_at: string;
  updated_at: string;
  tickets: BusOrderTicket[];
  user: unknown;
}

// Bus Order Details
export interface BusOrderDetails {
  external_order_id: string;
  tickets: BusOrderTicket[];
  payment_response_data: PaymentResponseData;
  external_response_data: ExternalOrderResponseData;
  user: unknown;
}

// Main Order interface (Bus Order)
export interface Order {
  id: string;
  order_number: string;
  type: 'bus' | 'food';
  status: 'pending' | 'paid' | 'cancelled';
  payment_status?: 'pending' | 'paid' | 'failed'; // Make this optional for compatibility
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  total_amount: string;
  payment_method: string;
  notes: string;
  created_at: string;
  updated_at: string;
  raw_order_data: RawOrderData;
  bus_order_details: BusOrderDetails;
}

// Legacy Ticket interface (for backward compatibility)
export interface Ticket {
  id: string;
  ticket_number: string;
  order_id: string;
  bus_schedule_id: string;
  dropoff_id: string;
  price: number;
  ticket_type: string;
  departure_date: string;
  departure_time: string;
  created_at: string;
  updated_at: string;
  busSchedule: BusSchedule;
  busDropoff: BusDropoff;
}

// Order list response
export interface OrderListResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Order query parameters
export interface OrderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'pending' | 'paid' | 'cancelled';
  date_from?: string;
  date_to?: string;
  min_amount?: number;
  max_amount?: number;
}

// Order update request
export interface OrderUpdateRequest {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  total_amount: number;
  status: 'pending' | 'paid' | 'cancelled';
  tickets: {
    bus_schedule_id: string;
    dropoff_id: string;
    departure_date: string;
    ticket_type: string;
    quantity: number;
  }[];
}

// Order status update request
export interface OrderStatusUpdateRequest {
  status: 'paid' | 'cancelled';
  note?: string;
}
