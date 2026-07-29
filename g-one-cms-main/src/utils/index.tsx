// Định dạng số sang tiền Việt Nam (VND), ví dụ: 1000000 -> '1.000.000₫'
export function formatCurrencyVN(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return '--';
  // Sử dụng Intl.NumberFormat để format tiền tệ Việt Nam
  return new Intl.NumberFormat('vi-VN').format(Number(amount)) + '₫';
}

// Format date for display
export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
