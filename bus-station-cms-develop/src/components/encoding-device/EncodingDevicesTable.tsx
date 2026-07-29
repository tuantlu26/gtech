import React, { useCallback } from 'react'
import { DataTable } from '../table/DataTable'
import {
  encodingDevicesColumns,
  getEncodingDeviceActions,
} from './EncodingDevicesColumns'
import type { EncodingDevice } from '@/types/encoding-device.types'
import type { ColumnDef } from '@tanstack/react-table'
import type { TableAction } from '../table/types'
import { Card, CardContent } from '@/components/ui/card'

interface EncodingDevicesTableProps {
  devices: Array<EncodingDevice>
  loading?: boolean
  onDelete?: (deviceId: string) => void
  onEdit?: (device: EncodingDevice) => void
  onRefresh?: () => void
  onTestConnection?: (deviceId: string) => void
  onConfig?: (device: EncodingDevice) => void // Thêm handler cho cấu hình
  // Thêm pagination props
  currentPage: number
  pageSize: number
  totalRecords: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  // Thêm selection props
  onSelectionChange?: (selectedIds: Array<string>) => void
  selectedDeviceIds?: Array<string>
}

const EncodingDevicesTable: React.FC<EncodingDevicesTableProps> = React.memo(
  ({
    devices,
    loading = false,
    onDelete,
    onEdit,
    onTestConnection,
    onConfig, // Nhận prop onConfig
    currentPage,
    pageSize,
    totalRecords,
    onPageChange,
    onPageSizeChange,
    // Nhận selection props
    onSelectionChange,
  }) => {
    // Xóa local state cho pagination vì giờ sử dụng props từ parent
    // const [currentPage, setCurrentPage] = useState(1)
    // const [pageSize, setPageSize] = useState(10)

    // Tạo wrapper function để xử lý selection change
    const handleSelectionChange = useCallback(
      (selectedItems: Array<Record<string, unknown>>) => {
        const selectedIds = selectedItems.map((item) => item.id as string)
        onSelectionChange?.(selectedIds)
      },
      [onSelectionChange],
    )

    // Tạo actions cho từng device
    const getRowActions = useCallback(
      (device: EncodingDevice) => {
        if (!onDelete && !onEdit && !onTestConnection) {
          return []
        }

        const actions = getEncodingDeviceActions(
          onDelete,
          onEdit,
          onTestConnection,
          onConfig,
        )

        return actions(device)
      },
      [onDelete, onEdit, onTestConnection, onConfig],
    )

    // Handler cho việc thay đổi trang - giờ sử dụng prop function
    // const handlePageChange = useCallback((page: number) => {
    //   setCurrentPage(page)
    // }, [])

    // Handler cho việc thay đổi kích thước trang - giờ sử dụng prop function
    // const handlePageSizeChange = useCallback((size: number) => {
    //   setPageSize(size)
    //   setCurrentPage(1) // Reset về trang đầu khi thay đổi page size
    // }, [])

    if (loading) {
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Đang tải danh sách thiết bị...</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Table */}
        {/* <div className="flex-1 min-h-0"> */}
        <DataTable
          data={devices as any}
          columns={
            encodingDevicesColumns as Array<ColumnDef<Record<string, unknown>>>
          }
          isLoading={loading}
          emptyMessage="Không có dữ liệu"
          enableSelection={true}
          onSelectionChange={handleSelectionChange}
          rowActions={
            onDelete || onEdit || onConfig
              ? (getRowActions as unknown as (
                  item: Record<string, unknown>,
                ) => Array<TableAction<Record<string, unknown>>>)
              : undefined
          }
          getRowId={(device) => device.id as string}
          pagination={{
            current: currentPage,
            total: totalRecords,
            pageSize: pageSize,
            onPageChange: onPageChange,
            showTotal: true,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            onPageSizeChange: onPageSizeChange,
          }}
          heightContent="h-[calc(100vh-160px)]"
        />
        {/* </div> */}
      </div>
    )
  },
)

EncodingDevicesTable.displayName = 'EncodingDevicesTable'

export default EncodingDevicesTable
