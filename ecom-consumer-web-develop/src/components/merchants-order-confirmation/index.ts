export { OrderItemCard } from "./OrderItemCard";
export { CustomerInfoSection } from "./CustomerInfoSection";
export { DeliveryOptionsSection } from "./DeliveryOptionsSection";
export { OrderNoteSection } from "./OrderNoteSection";
export { BottomTotalSection } from "./BottomTotalSection";
export { OrderHeader } from "./OrderHeader";
export { MultipleRestaurantOrderSummary } from "./MultipleRestaurantOrderSummary";
export { PaymentOptionsSection } from "./DeliveryOptionsSection";
export { VietQRPopup } from "./VietQRPopup";

// Re-export types from common types file
export type {
  CustomerInfo,
  DeliveryOption,
  OrderFormData,
} from "@/shared/types/order-confirmation.types";
