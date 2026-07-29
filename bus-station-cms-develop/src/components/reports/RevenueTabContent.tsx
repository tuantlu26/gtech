import React from 'react'
import { createRevenueColumns } from './RevenueColumns'
import { RenewalModal } from './RenewalModal'
import { ExitDetailModal } from './ExitDetailModal'
import { VehicleDetailModal } from './VehicleDetailModal'
import type { Transaction } from '@/lib/parking-service/types'
import type { TransactionFilters } from '@/hooks/useTransactions'
import { TypedDataTable } from '@/components/encoding-device/TableWrapper'

// Export TabType enum để sử dụng trong file này
export enum TabType {
  ALL = 'all',
  PRE_PAYMENT = 'pre_payment',
  EXIT_PAYMENT = 'exit_payment',
  VEHICLE_RENEWAL = 'vehicle_renewal',
}

// Interface cho props của RevenueTabContent
interface RevenueTabContentProps {
  filters: TransactionFilters
  transactionData: any
  isLoading: boolean
  error: any
  handlePageChange: (page: number, pageSize: number) => void
}

// Component hiển thị nội dung của từng tab
export const RevenueTabContent = React.memo(
  ({
    filters,
    transactionData,
    isLoading,
    error,
    handlePageChange,
  }: RevenueTabContentProps) => {
    const [renewalModalOpen, setRenewalModalOpen] = React.useState(false)
    const [selectedTransaction, setSelectedTransaction] =
      React.useState<Transaction | null>(null)
    const [exitDetailOpen, setExitDetailOpen] = React.useState(false)
    const [selectedExitId, setSelectedExitId] = React.useState<string | null>(
      null,
    )
    const [entryDetailOpen, setEntryDetailOpen] = React.useState(false)
    const [selectedEntryId, setSelectedEntryId] = React.useState<string | null>(
      null,
    )

    // Handle renewal click
    const handleRenewalClick = React.useCallback((transaction: Transaction) => {
      // Lấy vehicleId từ transaction (có thể cần mapping tùy vào cấu trúc data)
      const vehicleId = transaction.targetId || transaction.id
      if (vehicleId) {
        setSelectedTransaction(transaction)
        setRenewalModalOpen(true)
      }
    }, [])

    // Handle renewal success
    const handleRenewalSuccess = React.useCallback(() => {
      // Có thể trigger refetch data nếu cần
      console.log('Renewal successful, should refetch data')
    }, [])

    // Handler to open detail modal based on transaction type
    const handleViewDetail = React.useCallback((transaction: Transaction) => {
      if (transaction.targetType === 1 && transaction.targetId) {
        setSelectedExitId(transaction.targetId)
        setExitDetailOpen(true)
      } else if (transaction.targetType === 0 && transaction.targetId) {
        setSelectedEntryId(transaction.targetId)
        setEntryDetailOpen(true)
      }
    }, [])

    // Tạo columns với callback
    const columns = React.useMemo(
      () =>
        createRevenueColumns(
          {
            onRenewalClick: handleRenewalClick,
            onViewDetail: handleViewDetail,
          },
          (filters.pageIndex || 0) + 1,
          filters.pageSize || 10,
        ),
      [
        handleRenewalClick,
        handleViewDetail,
        filters.pageIndex,
        filters.pageSize,
      ],
    )

    return (
      <div className="flex flex-col gap-4">
        {/* Data Table */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <TypedDataTable<Transaction>
            data={transactionData?.data || []}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="Không có dữ liệu giao dịch"
            pagination={{
              current: (filters.pageIndex || 0) + 1, // Convert to 1-based for UI
              total: transactionData?.totalCount || 0,
              pageSize: filters.pageSize || 10,
              onPageChange: (page: number) =>
                handlePageChange(page, filters.pageSize || 10),
              showTotal: true,
            }}
            heightContent="h-[calc(100vh-440px)]"
          />
        </div>

        {/* Error handling */}
        {error && (
          <div className="flex-shrink-0 text-red-500 text-center py-4">
            Lỗi khi tải dữ liệu: {error.message}
          </div>
        )}

        {/* Renewal Modal */}
        {selectedTransaction && (
          <RenewalModal
            open={renewalModalOpen}
            onOpenChange={setRenewalModalOpen}
            vehicleId={
              selectedTransaction.targetId || selectedTransaction.id || ''
            }
            onRenewalSuccess={handleRenewalSuccess}
          />
        )}

        {/* Exit Detail Modal */}
        <ExitDetailModal
          open={exitDetailOpen}
          onOpenChange={setExitDetailOpen}
          exitId={selectedExitId}
        />

        {/* Entry Detail Modal */}
        <VehicleDetailModal
          open={entryDetailOpen}
          onOpenChange={setEntryDetailOpen}
          entryId={selectedEntryId}
        />
      </div>
    )
  },
)

RevenueTabContent.displayName = 'RevenueTabContent'
