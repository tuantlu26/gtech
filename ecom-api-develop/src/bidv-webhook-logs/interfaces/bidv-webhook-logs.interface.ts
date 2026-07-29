export interface IBidvWebhookPayBillReq {
  trans_id: string;
  trans_date: string;
  customer_id: string;
  bill_id: string;
  amount: string;
  service_id?: string;
  checksum: string;
}

export interface IBidvWebhookGetBillReq {
  customer_id: string;
  service_id?: string;
  checksum: string;
}
