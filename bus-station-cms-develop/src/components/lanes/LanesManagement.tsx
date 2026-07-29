import { useCallback, useMemo, useState } from 'react'
import {
  Edit,
  MoreHorizontal,
  Plus,
  Power,
  PowerOff,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { LaneModal } from './LaneModal'
import type { ColumnDef } from '@tanstack/react-table'
import type { Lane, LanesQueryParams } from '@/types/lane.types'
import type { FilterConfig } from '@/components/table/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/table/DataTable'
import { useDeleteLane, useLanes, useToggleLaneStatus } from '@/hooks/useLanes'
import { LaneType } from '@/types/lane.types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { TableFilters } from '@/components/table'

/**
 * Component quản lý lanes với bảng dữ liệu và các chức năng CRUD
 */
export function LanesManagement() {
  // State quản lý modal và dialog
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLane, setEditingLane] = useState<Lane | null>(null)
  const [deletingLaneId, setDeletingLaneId] = useState<string | null>(null)

  // State cho filter và search
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<LaneType | 'all'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  // Tạo query params từ state
  const queryParams = useMemo<LanesQueryParams>(() => {
    const params: LanesQueryParams = {
      page: currentPage,
      limit: pageSize,
    }
    if (searchTerm) params.search = searchTerm
    if (selectedType !== 'all') params.type = selectedType
    return params
  }, [currentPage, pageSize, searchTerm, selectedType])

  // API hooks
  const { data: lanesData, isLoading, error } = useLanes(queryParams)
  const deleteLaneMutation = useDeleteLane()
  const toggleStatusMutation = useToggleLaneStatus()

  // Handlers
  const handleCreate = useCallback(() => {
    setEditingLane(null)
    setIsModalOpen(true)
  }, [])

  const handleEdit = useCallback((lane: Lane) => {
    setEditingLane(lane)
    setIsModalOpen(true)
  }, [])

  const handleDelete = useCallback((laneId: string) => {
    setDeletingLaneId(laneId)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (!deletingLaneId) return

    try {
      await deleteLaneMutation.mutateAsync(deletingLaneId)
      toast.success('Xóa lane thành công')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Có lỗi xảy ra khi xóa lane',
      )
    } finally {
      setDeletingLaneId(null)
    }
  }, [deleteLaneMutation, deletingLaneId])

  const handleToggleStatus = useCallback(
    async (laneId: string) => {
      try {
        await toggleStatusMutation.mutateAsync(laneId)
        toast.success('Cập nhật trạng thái lane thành công')
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Có lỗi xảy ra khi cập nhật trạng thái',
        )
      }
    },
    [toggleStatusMutation],
  )

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value)
    setCurrentPage(1) // Reset về trang đầu khi search
  }, [])

  const handleTypeChange = useCallback((value: string) => {
    setSelectedType(value as LaneType | 'all')
    setCurrentPage(1) // Reset về trang đầu khi thay đổi filter
  }, [])

  // const handleLaneCreated = useCallback(
  //   async (laneId: string) => {
  //     // Refetch data để lấy lane mới
  //     const result = await refetch()
  //     if (result.data?.lanes) {
  //       // Tìm lane vừa tạo và set làm editing lane
  //       const newLane = result.data.lanes.find((lane) => lane.id === laneId)
  //       if (newLane) {
  //         setEditingLane(newLane as unknown as Lane)
  //       }
  //     }
  //   },
  //   [refetch],
  // )

  // Định nghĩa columns cho bảng
  const columns = useMemo<Array<ColumnDef<any>>>(
    () => [
      {
        id: 'actions',
        header: 'Thao tác',
        cell: ({ row }) => {
          const lane = row.original as Lane
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEdit(lane)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Sửa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleToggleStatus(lane.id)}>
                  {lane.isActive ? (
                    <>
                      <PowerOff className="mr-2 h-4 w-4" />
                      Tạm dừng
                    </>
                  ) : (
                    <>
                      <Power className="mr-2 h-4 w-4" />
                      Kích hoạt
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDelete(lane.id)}
                  className="text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Xóa
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
      {
        accessorKey: 'name',
        header: 'Tên lane',
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue('name')}</div>
        ),
      },
      {
        accessorKey: 'code',
        header: 'Mã lane',
        cell: ({ row }) => (
          <div className="font-mono text-sm">{row.getValue('code')}</div>
        ),
      },
      {
        accessorKey: 'type',
        header: 'Loại',
        cell: ({ row }) => {
          const type = String(row.getValue('type') || '')
          const typeLabels: Record<string, string> = {
            [LaneType.ENTRY]: 'Vào',
            [LaneType.EXIT]: 'Ra',
            [LaneType.KIOSK_ENTRY]: 'Kiosk vào',
            [LaneType.KIOSK_EXIT]: 'Kiosk ra',
          }
          return (
            <Badge variant={type.includes('entry') ? 'default' : 'secondary'}>
              {typeLabels[type] || type}
            </Badge>
          )
        },
      },
      {
        accessorKey: 'computerMachine',
        header: 'Máy tính',
        cell: ({ row }) => (
          <div className="text-sm">{row.getValue('computerMachine')}</div>
        ),
      },
      {
        accessorKey: 'isActive',
        header: 'Trạng thái',
        cell: ({ row }) => {
          const isActive = Boolean(row.getValue('isActive'))
          return (
            <Badge variant={isActive ? 'default' : 'secondary'}>
              {isActive ? 'Hoạt động' : 'Tạm dừng'}
            </Badge>
          )
        },
      },
    ],
    [handleEdit, handleToggleStatus, handleDelete],
  )

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-2">
            Có lỗi xảy ra khi tải danh sách lanes
          </p>
          <p className="text-gray-500 text-sm">
            {error instanceof Error ? error.message : 'Lỗi không xác định'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-extrabold">Quản lý Lanes</h1>
          <p className="text-gray-600">Quản lý các lane ra vào của bãi đỗ xe</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm lane mới
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <TableFilters
          filters={
            [
              {
                key: 'search',
                label: 'Tìm kiếm',
                type: 'search',
                placeholder: 'Tìm kiếm theo tên hoặc mã lane...',
              },
              {
                key: 'type',
                label: 'Loại lane',
                type: 'select',
                options: [
                  { value: 'all', label: 'Tất cả loại' },
                  { value: LaneType.ENTRY, label: 'Vào' },
                  { value: LaneType.EXIT, label: 'Ra' },
                  { value: LaneType.KIOSK_ENTRY, label: 'Kiosk vào' },
                  { value: LaneType.KIOSK_EXIT, label: 'Kiosk ra' },
                ],
              },
            ] as Array<FilterConfig>
          }
          values={{ search: searchTerm, type: selectedType }}
          onChange={(key, value) => {
            if (key === 'search') handleSearch((value as string) || '')
            if (key === 'type') handleTypeChange((value as string) || 'all')
          }}
          onApply={(localValues) => {
            handleSearch((localValues.search as string) || '')
            handleTypeChange((localValues.type as string) || 'all')
          }}
          onReset={() => {
            handleSearch('')
            handleTypeChange('all')
          }}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={lanesData?.lanes || []}
        isLoading={isLoading}
        pagination={{
          current: currentPage,
          total: lanesData?.total || 0,
          pageSize,
          onPageChange: setCurrentPage,
        }}
      />

      {/* Modal tạo/sửa lane */}
      <LaneModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        lane={editingLane}
      />

      {/* Dialog xác nhận xóa */}
      <AlertDialog
        open={!!deletingLaneId}
        onOpenChange={() => setDeletingLaneId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa lane</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa lane này? Hành động này không thể hoàn
              tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteLaneMutation.isPending}
            >
              {deleteLaneMutation.isPending ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
