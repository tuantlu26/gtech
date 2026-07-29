import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Card, CardContent } from '../ui/card'
import { ExpandedScheduleRow } from './ExpandedScheduleRow'
import { getScheduleColumns } from './BusScheduleColumns'
import type { BusSchedule } from '@/types/bus-schedule.types'
import type { BusDropoff } from '@/types/bus-dropoff.types'
import type { ColumnDef } from '@tanstack/react-table'
import { BusScheduleModal } from '@/components/bus-schedules/BusScheduleModal'
import { BusDropoffModal } from '@/components/bus-dropoffs/BusDropoffModal'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/table/DataTable'
import { useBusSchedules } from '@/hooks/useBusSchedules'
import {
  useDeleteBusDropoff,
  useUpdateDropoffsOrder,
} from '@/hooks/useBusDropoffs'

interface BusScheduleManagementProps {
  busId?: string // Nếu có busId thì chỉ hiển thị lịch trình của xe đó
}

// Component chính quản lý lịch trình xe buýt
export const BusScheduleManagement = React.memo<BusScheduleManagementProps>(
  ({ busId }) => {
    // State management
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
    const [selectedSchedule, setSelectedSchedule] =
      useState<BusSchedule | null>(null)
    const [searchTerm] = useState('')

    // State cho modal điểm dừng
    const [isDropoffModalOpen, setIsDropoffModalOpen] = useState(false)
    const [selectedDropoff, setSelectedDropoff] = useState<BusDropoff | null>(
      null,
    )
    const [currentScheduleId, setCurrentScheduleId] = useState<string>('')

    // State cho expanded rows
    const [expandedState, setExpandedState] = useState<Record<string, boolean>>(
      {},
    )

    // Hooks
    const { data: schedules = [], isLoading, error } = useBusSchedules(busId)
    const deleteDropoffMutation = useDeleteBusDropoff()
    const updateDropoffsOrderMutation = useUpdateDropoffsOrder()

    // Event handlers cho lịch trình
    const handleCreateSchedule = useCallback(() => {
      setSelectedSchedule(null)
      setIsScheduleModalOpen(true)
    }, [])

    const handleEditSchedule = useCallback((schedule: BusSchedule) => {
      setSelectedSchedule(schedule)
      setIsScheduleModalOpen(true)
    }, [])

    // Event handlers cho điểm dừng
    const handleCreateDropoff = useCallback((scheduleId: string) => {
      setCurrentScheduleId(scheduleId)
      setSelectedDropoff(null)
      setIsDropoffModalOpen(true)
    }, [])

    const handleCloseDropoffModal = useCallback(() => {
      setIsDropoffModalOpen(false)
      setCurrentScheduleId('')
      setSelectedDropoff(null)
    }, [])

    const handleEditDropoff = useCallback(
      (dropoff: BusDropoff, scheduleId: string) => {
        setCurrentScheduleId(scheduleId)
        setSelectedDropoff(dropoff)
        setIsDropoffModalOpen(true)
      },
      [],
    )

    const handleDeleteDropoff = useCallback(
      async (dropoffId: string, scheduleId: string) => {
        await deleteDropoffMutation.mutateAsync({
          busId: busId || '',
          scheduleId,
          dropoffId,
        })
      },
      [deleteDropoffMutation, busId],
    )

    // Handle expanded state change - chỉ cho phép 1 item mở rộng tại một thời điểm hoặc không có item nào
    const handleExpandedChange = useCallback(
      (newExpandedState: Record<string, boolean>) => {
        const expandedKeys = Object.keys(newExpandedState).filter(
          (key) => newExpandedState[key],
        )

        if (expandedKeys.length === 0) {
          // Không có item nào được expand - cho phép
          setExpandedState({})
        } else if (expandedKeys.length === 1) {
          // Có 1 item được expand - cho phép
          const expandedId = expandedKeys[0]
          setExpandedState({ [expandedId]: true })
        } else {
          // Có nhiều hơn 1 item được expand, chỉ giữ lại item cuối cùng
          const lastExpandedKey = expandedKeys[expandedKeys.length - 1]
          setExpandedState({ [lastExpandedKey]: true })
        }
      },
      [],
    )

    // Handler để xử lý reorder dropoffs
    const handleDropoffsReorder = useCallback(
      async (reorderedDropoffs: Array<BusDropoff>, scheduleId: string) => {
        // Cập nhật lại dropoff_order dựa trên vị trí mới
        const dropoffOrders = reorderedDropoffs.map((dropoff) => dropoff.id)

        try {
          await updateDropoffsOrderMutation.mutateAsync({
            busId: busId || '',
            scheduleId,
            dropoffOrders,
          })
        } catch (error) {
          console.error('Lỗi khi cập nhật thứ tự điểm dừng:', error)
        }
      },
      [busId, updateDropoffsOrderMutation],
    )

    // Memoized schedule columns
    const scheduleColumns = useMemo(
      () =>
        getScheduleColumns({
          onCreateDropoff: handleCreateDropoff,
          onEditSchedule: handleEditSchedule,
        }),
      [handleCreateDropoff, handleEditSchedule],
    )

    // Component render sub-component (expanded content)
    const renderSubComponent = useCallback(
      (schedule: BusSchedule) => {
        return (
          <ExpandedScheduleRow
            schedule={schedule}
            busId={busId}
            onEditDropoff={handleEditDropoff}
            onDeleteDropoff={handleDeleteDropoff}
            onReorderDropoffs={handleDropoffsReorder}
          />
        )
      },
      [busId, handleEditDropoff, handleDeleteDropoff, handleDropoffsReorder],
    )

    // Xác định row nào có thể expand
    const getRowCanExpand = useCallback(() => {
      return true // Tất cả lịch trình đều có thể expand để xem dropoffs
    }, [])

    // Reset state và tự động mở item đầu tiên khi busId hoặc schedules thay đổi
    useEffect(() => {
      // Reset state khi busId thay đổi
      setExpandedState({})

      // Tự động mở item đầu tiên khi schedules được load và có dữ liệu
      if (schedules.length > 0 && !isLoading) {
        // Kiểm tra xem schedules có thuộc về busId hiện tại không
        const isCurrentBusSchedules = schedules.some(
          (schedule) => schedule.bus.id === busId,
        )

        if (isCurrentBusSchedules) {
          const firstScheduleId = schedules[0].id
          setExpandedState({ [firstScheduleId]: true })
        }
      }
    }, [schedules, isLoading, busId]) // Thêm busId để đảm bảo reset khi chuyển xe

    // Memoized filtered data
    const filteredSchedules = useMemo(() => {
      if (schedules.length === 0) return []

      return schedules.filter((schedule) => {
        const matchesSearch =
          schedule.departure_place?.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          schedule.bus.license_plate
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          schedule.departure_time
            .toLowerCase()
            .includes(searchTerm.toLowerCase())

        return matchesSearch
      })
    }, [schedules, searchTerm])

    if (error) {
      return (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-destructive">
              Lỗi khi tải dữ liệu: {error.message}
            </div>
          </CardContent>
        </Card>
      )
    }

    return (
      <div className="flex flex-col h-full ">
        {/* DataTable cho lịch trình */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <DataTable
            data={
              filteredSchedules as unknown as Array<Record<string, unknown>>
            }
            columns={
              scheduleColumns as unknown as Array<
                ColumnDef<Record<string, unknown>>
              >
            }
            isLoading={isLoading}
            emptyMessage="Không có lịch trình nào"
            getRowId={(item) => (item as unknown as BusSchedule).id}
            // Row click để toggle expand - chỉ cho phép 1 item mở rộng tại một thời điểm
            onRowClick={(item: Record<string, unknown>) => {
              const schedule = item as unknown as BusSchedule
              const isExpanded = expandedState[schedule.id]

              if (isExpanded) {
                // Nếu item đang mở rộng thì đóng nó - không tự động mở item khác
                setExpandedState({})
              } else {
                // Nếu item đang đóng thì mở nó và đóng tất cả item khác
                setExpandedState({ [schedule.id]: true })
              }
            }}
            manualPagination={true}
            // Expanding props
            enableExpanding={false}
            expandedState={expandedState}
            onExpandedChange={handleExpandedChange}
            getRowCanExpand={
              getRowCanExpand as unknown as (
                item: Record<string, unknown>,
              ) => boolean
            }
            renderSubComponent={
              renderSubComponent as unknown as (
                item: Record<string, unknown>,
              ) => React.ReactNode
            }
            // Custom row styling để highlight expanded row
            getRowClassName={(item: Record<string, unknown>) => {
              const schedule = item as unknown as BusSchedule
              const isExpanded = expandedState[schedule.id]
              return isExpanded
                ? 'border-t border-r border-l border-[#FF7F37] !rounded-t-lg !rounded-b-none border-b-0'
                : ''
            }}
            // Bỏ hiển thị expand button mặc định
            renderExpandButton={() => null}
            expandedCellClassName="border-b border-r border-l border-[#FF7F37] rounded-b-lg -mt-3"
            tableStyle="bg-gray-200"
            heightContent="flex-1 min-h-0 pb-14 bg-white overflow-auto"
          />

          {/* Nút thêm lịch trình */}
          <div className="fixed bottom-6 left-[calc(65%)] z-10 ">
            <Button
              onClick={handleCreateSchedule}
              className="bg-blue-500 hover:bg-blue-600 text-white shadow-lg"
            >
              <Plus className="h-4 w-4 mr-2 rounded-2xl" />
              Thêm lịch trình
            </Button>
          </div>
        </div>

        {/* Modal lịch trình */}
        <BusScheduleModal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          schedule={selectedSchedule}
          defaultBusId={busId}
        />

        {/* Modal điểm dừng */}
        <BusDropoffModal
          isOpen={isDropoffModalOpen}
          onClose={handleCloseDropoffModal}
          dropoff={selectedDropoff}
          busId={busId || ''}
          scheduleId={currentScheduleId}
        />
      </div>
    )
  },
)

BusScheduleManagement.displayName = 'BusScheduleManagement'
