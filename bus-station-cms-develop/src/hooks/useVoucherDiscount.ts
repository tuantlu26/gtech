import { useCallback } from 'react'
import { VoucherUsageService } from '@/lib/parking-service/services'

/**
 * Hook để áp dụng voucher discount im lặng trong background
 * Không throw error, chỉ log để không ảnh hưởng đến UI
 */
export const useVoucherDiscount = () => {
  const voucherUsageService = new VoucherUsageService()

  // Áp dụng voucher discount
  const applyVoucherDiscount = useCallback(
    async (voucherCode: string, accessKeyCode: string) => {
      if (!voucherCode || !accessKeyCode) {
        console.warn('⚠️ Missing voucherCode or accessKeyCode for discount')
        return null
      }

      try {
        // Gọi service để áp dụng discount
        // transactionTargetType = 1 cho exit transactions
        const result = await voucherUsageService.applyVoucherDiscount(
          voucherCode,
          accessKeyCode,
          1, // Exit transaction type
        )

        return result
      } catch (error) {
        // Log error nhưng không throw
        console.warn('⚠️ useVoucherDiscount error:', error)
        return null
      }
    },
    [voucherUsageService],
  )

  return {
    applyVoucherDiscount,
  }
}