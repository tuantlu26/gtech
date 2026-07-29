import React from 'react'
import type { VoucherUsageStats } from '@/hooks/useVoucherUsage'
import { formatCurrency } from '@/utils/currencyFormatter'

interface VoucherUsageStatsCardsProps {
  stats: VoucherUsageStats
}

/**
 * Component hiển thị thống kê voucher usage
 * Bao gồm: tổng số voucher đã dùng, tổng tiền đã giảm
 */
export const VoucherUsageStatsCards = React.memo<VoucherUsageStatsCardsProps>(
  ({ stats }) => {
    return (
      <div className="flex flex-col md:flex-row gap-2">
        {/* Tổng số voucher đã dùng */}
        <div className="py-1.5 px-3 bg-[#0c68e921] rounded-lg">
          <div className="flex items-center gap-x-2.5">
            <p className="text-sm font-bold text-[#0c68e9]">
              Tổng số voucher đã dùng
            </p>
            <p className="text-[18px] font-bold text-[#063ba7]">
              {stats.totalUsedVouchers.toLocaleString('vi-VN')}
            </p>
          </div>
        </div>

        {/* Tổng tiền đã giảm */}
        <div className="flex gap-x-2">
          <div className="py-1.5 px-3 bg-[#fff2f0] rounded-lg">
            <div className="flex items-center gap-x-2.5">
              <p className="text-sm font-bold text-[#ff5630]">
                Tổng tiền đã giảm
              </p>
              <p className="text-[18px] font-bold text-[#b71d18]">
                {formatCurrency(stats.totalDiscountAmount)}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  },
)

VoucherUsageStatsCards.displayName = 'VoucherUsageStatsCards'
