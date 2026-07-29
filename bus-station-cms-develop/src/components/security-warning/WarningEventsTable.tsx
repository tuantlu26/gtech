import React from 'react'
import type { Alarm } from '@/lib/parking-service/types/alarm.types'
import { DataTable } from '@/components/table/DataTable'
import { useAlarmTableColumns } from '@/components/security-warning/AlarmColumns'

interface WarningEventsTableProps {
  data: Array<Alarm>
  isLoading: boolean
  error?: Error | null
  pagination?: {
    current: number
    total: number
    pageSize: number
    onPageChange: (page: number) => void
    showSizeChanger?: boolean // Hiển thị tùy chọn thay đổi kích thước trang
    pageSizeOptions?: Array<number> // Các tùy chọn kích thước trang
    onPageSizeChange?: (size: number) => void // Hàm xử lý thay đổi kích thước trang
  }
  onViewDetail: (alarm: Alarm) => void
}

/**
 * Component table hiển thị danh sách warning events
 */
export const WarningEventsTable = React.memo(
  ({
    data,
    isLoading,
    error,
    pagination,
    onViewDetail,
  }: WarningEventsTableProps) => {
    // Columns cho table
    const columns = useAlarmTableColumns(
      { onViewDetail },
      pagination?.current || 1,
      pagination?.pageSize || 10,
    )

    return (
      <>
        {error && (
          <div className="text-center py-8">
            <p className="text-red-600">Lỗi khi tải dữ liệu: {error.message}</p>
          </div>
        )}

        {!error && (
          <DataTable
            data={data as unknown as Array<Record<string, unknown>>}
            columns={columns as any}
            isLoading={isLoading}
            pagination={pagination}
            heightTable="h-[calc(100vh-330px)]"
            // Nếu muốn style động cho row (ví dụ: đổi màu khi cảnh báo), có thể dùng getRowStyle
            // getRowStyle={row => row.code ? { background: '#fffbe6' } : undefined}
          />
        )}
      </>
    )
  },
)

WarningEventsTable.displayName = 'WarningEventsTable'
