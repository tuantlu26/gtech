import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import { QUERY_KEY } from "../api/keys";
import { GET_ORDER_BY_ID_API_ENDPOINT } from "../api/apiEndpoint";

// Define nested interfaces based on the actual API response
interface ImageSizes {
  large: string;
  small: string;
  medium: string;
  original: string;
  thumbnail: string;
}

interface BusImage {
  id: string;
  sizes: ImageSizes;
  uploadedAt: string;
  originalName: string;
}

interface Fleet {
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

interface Bus {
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
  fleet: Fleet;
}

interface Place {
  id: number;
  parentId?: number;
  type: string;
  name: string;
  tags?: string;
  level: number;
  code: string;
}

interface BusSchedule {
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

interface Dropoff {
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

interface ExternalTicketData {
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
  reserved_until: string;
  reservation_reference: string;
  bus_schedule: BusSchedule;
  dropoff: Dropoff;
}

export interface OrderTicket {
  id: string;
  ticket_number: string;
  external_ticket_id: string;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: string;
  quantity: number;
  price: string;
  status: string;
  departure_location: string;
  arrival_location: string;
  departure_time: string;
  arrival_time: string;
  seat_number: string | null;
  ticket_type: string;
  external_ticket_data: ExternalTicketData;
}

export interface OrderData {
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
  tickets: OrderTicket[];
  payment_response_data?: unknown;
  external_response_data?: unknown;
  qr_code_expires_at?: string;
  qr_remaining_time_seconds?: number;
  is_qr_expired?: boolean;
  reservation_reference?: string;
  reservation_expires_at?: string;
}

// Helper functions to extract data from the complex nested structure
export const getCompanyName = (orderData: OrderData): string => {
  return orderData.tickets[0]?.external_ticket_data?.bus_schedule?.bus?.fleet?.name || "Unknown Company";
};

export const getBusImage = (orderData: OrderData): string => {
  return orderData.tickets[0]?.external_ticket_data?.bus_schedule?.bus?.images?.[0]?.sizes?.medium || "";
};

export const getDurationInMinutes = (orderData: OrderData): number => {
  return orderData.tickets[0]?.external_ticket_data?.dropoff?.duration_minutes || 0;
};

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    return `${mins}m`;
  }
};

// API function to fetch order details by ID
const fetchOrderDetail = async (orderId: string): Promise<OrderData> => {
  const response = await axiosInstance.get(
    `${GET_ORDER_BY_ID_API_ENDPOINT}/${orderId}`
  );

  // The API returns the data directly, not wrapped in a data property
  return response.data;
};

// Query key for caching
const getOrderDetailQueryKey = (orderId: string) => [
  QUERY_KEY.ORDER_DETAIL_QUERY_KEY,
  orderId,
];

export const useOrderDetail = (orderId: string) => {
  return useQuery({
    queryKey: getOrderDetailQueryKey(orderId),
    queryFn: () => fetchOrderDetail(orderId),
    // Enable the query only if we have an order ID
    enabled: Boolean(orderId),
  });
};