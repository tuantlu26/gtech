import { DeliveryTypeEnum } from "@/features/merchants/constants";

export interface CustomerInfo {
  name: string;
  phone: string;
}

export type DeliveryOption = DeliveryTypeEnum;

export interface OrderFormData {
  customerInfo: CustomerInfo;
  deliveryOption: DeliveryOption;
  note: string;
}
