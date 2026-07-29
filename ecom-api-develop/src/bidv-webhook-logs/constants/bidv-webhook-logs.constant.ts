export const BIDV_WEBHOOK_RESPONSE = {
  INTERNAL_SERVER_ERROR: {
    result_code: '096',
    result_desc: 'Có lỗi hệ thống',
  },
  INVALID_SIGNATURE: {
    result_code: '007',
    result_desc: 'Sai chữ ký/Sai checksum',
  },
  CUSTOMER_NOT_FOUND: {
    result_code: '017',
    result_desc: 'Mã khách hàng không đúng/ không tồn tại',
  },
  SUCCESS: {
    result_code: '000',
    result_desc: 'success',
  },
  MISSING_PARAMS: {
    result_code: '145',
    result_desc: 'Thiếu tham số ',
  },
  NOT_ENOUGH_PRICE: {
    result_code: '026',
    result_desc: 'Số tiền gửi lên không đúng với số tiền trong hóa đơn',
  },
  ORDER_PAID: {
    result_code: '001',
    result_desc: 'Hóa đơn đã gạch nợ rồi (mỗi hóa đơn chỉ gạch nợ 1 lần) ',
  },
  ORDER_NOT_FOUND: {
    result_code: '001',
    result_desc: 'Khách hàng không có hóa đơn',
  },
  QR_CODE_EXPIRED: {
    result_code: '97',
    result_desc: 'QR code has expired - Order marked as failed',
  },
};
