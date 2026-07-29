import { BidvChannelId } from '../enums/bidv-openapi.enums';

export interface IBidvGetAccessTokenRequest {
  grant_type: string;
  client_id: string;
  client_secret: string;
  scope: string;
}

export interface IBidvGetAccessTokenResponse {
  token_type: 'Bearer';
  access_token: string;
  scope: string;
  expires_in: number;
  consented_on: number;
}

interface IBidvEncryptRecipient {
  encrypted_key: string;
  header?: unknown;
}

export interface IBidvEncryptBody {
  protected: string;
  ciphertext: string;
  iv: string;
  tag: string;
  recipients: IBidvEncryptRecipient[];
}

export interface IBidvCheckTransactionReq {
  serviceId: string;
  merchantId: string;
  merchantName: string;
  channelId: BidvChannelId;
  rootRequestId?: string;
  rootRequestDate?: string;
  type?: string;
  terminalId?: string;
  extraInfo1?: string;
  extraInfo2?: string;
  extraInfo3?: string;
  extraInfo4?: string;
  extraInfo5?: string;
}

export interface IBidvGenerateQrCodeReq {
  serviceId: string;
  code: string;
  name: string;

  serviceCode?: string;
  amount?: string;
  description?: string;
  extraInfo1?: string;
  extraInfo2?: string;
  extraInfo3?: string;
  extraInfo4?: string;
  extraInfo5?: string;
}

export interface IBidvGenerateQrCodeRes {
  errorCode: string;
  errorDesc: string;
  vietQR?: string;
  vietQRImage?: string;
  extraInfo1?: string;
  extraInfo2?: string;
  extraInfo3?: string;
  extraInfo4?: string;
  extraInfo5?: string;
}
