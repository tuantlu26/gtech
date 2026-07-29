import React from 'react'
import { DollarSign, NotepadTextIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/utils/currencyFormatter'

// Interface cho thống kê doanh thu
export interface RevenueStatistics {
  totalTransactions: number
  totalRevenue: number
  cashRevenue: number
  digitalRevenue: number
  successfulTransactions: number
  failedTransactions: number
}

// Interface cho circular progress component
interface CircularProgressProps {
  percentage: number // Tỷ lệ phần trăm (0-100)
  color: string // Màu viền progress
  children: React.ReactNode // Icon bên trong
}

// Component tạo circular progress indicator
const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  color,
  children,
}) => {
  // Tính toán stroke-dasharray và stroke-dashoffset cho progress
  const radius = 18 // Bán kính circle
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      {/* Background circle */}
      <svg
        className="absolute inset-0 w-full h-full transform -rotate-90"
        viewBox="0 0 40 40"
      >
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="2"
        />
        {/* Progress circle */}
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      {/* Icon bên trong */}
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}

// Component hiển thị thống kê doanh thu
export const RevenueStatsCards = React.memo(
  ({ stats }: { stats: RevenueStatistics }) => {
    // Tính toán tỷ lệ phần trăm giao dịch thành công
    const successPercentage =
      stats.totalTransactions > 0
        ? (stats.totalTransactions / stats.totalTransactions) * 100
        : 0

    return (
      <div className="grid grid-cols-2 gap-2">
        {/* Tổng số giao dịch */}
        <Card>
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={100} color="#2563eb">
                <NotepadTextIcon className="size-5 text-blue-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Tổng số</p>
                <p className="text-sm font-semibold text-gray-600">
                  {stats.totalTransactions} giao dịch
                </p>
                <p className="text-sm font-bold text-gray-600">
                  {formatCurrency(stats.totalRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Thành công */}
        <Card>
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={successPercentage} color="#16a34a">
                <DollarSign className="size-5 text-green-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Thành công</p>
                <p className="text-sm font-semibold text-gray-600">
                  {stats.totalTransactions} giao dịch
                </p>
                <p className="text-sm font-bold text-gray-600">
                  {formatCurrency(stats.totalRevenue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doanh thu tiền mặt */}
        {/* <Card>
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={cashPercentage} color="#ea580c">
                <CreditCard className="h-5 w-5 text-orange-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Tiền mặt</p>
                <p className="text-xs font-bold text-orange-600">
                  {formatCurrency(stats.cashRevenue)} VNĐ
                </p>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Doanh thu kỹ thuật số */}
        {/* <Card>
          <CardContent className="px-4">
            <div className="flex items-center gap-x-2">
              <CircularProgress percentage={digitalPercentage} color="#7c3aed">
                <Wallet className="h-5 w-5 text-purple-600" />
              </CircularProgress>
              <div>
                <p className="text-sm font-bold text-gray-600">Kỹ thuật số</p>
                <p className="text-xs font-bold text-purple-600">
                  {formatCurrency(stats.digitalRevenue)} VNĐ
                </p>
              </div>
            </div>
          </CardContent>
        </Card> */}
      </div>
    )
  },
)

RevenueStatsCards.displayName = 'RevenueStatsCards'
