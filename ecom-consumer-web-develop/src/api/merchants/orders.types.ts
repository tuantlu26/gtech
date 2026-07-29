import {
  DeliveryTypeEnum,
  OrderStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
} from "@/features/merchants/constants";

export interface CreateOrderRequest {
  food_court_table_id: string;
  delivery_type: DeliveryTypeEnum;
  special_instructions?: string;
  payment_method: PaymentTypeEnum;
  items: OrderItemRequest[];
}

export interface OrderItemRequest {
  food_item_id: string;
  quantity: number;
  special_instructions?: string;
}

export interface VietQRPaymentResponse {
  errorCode: string;
  errorDesc: string;
  vietQR: string;
  vietQRImage: string; // Base64 encoded image
  extraInfo1: string; // Account name
  extraInfo2: string; // Account number
  extraInfo3: string; // Order number/content
  extraInfo4: string; // Bank name
  qrTtlSeconds?: number; // NEW - Time to live in seconds
}

export interface CreateOrderResponse {
  id: string;
  user_id: number;
  food_court_table_id: string;
  order_number: string;
  delivery_type: string;
  special_instructions: string;
  total_amount: number;
  status: OrderStatusEnum;
  payment_status: PaymentStatusEnum;
  payment_method: string;
  ordered_at: string;
  estimated_ready_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  payment_response_data?: VietQRPaymentResponse;
  external_response_data: any;
  qr_code_expires_at: string;
  qr_remaining_time_seconds: number;
  is_qr_expired: boolean;
}
