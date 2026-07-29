import React, { useState, useCallback } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface LanesSectionProps {
  form: UseFormReturn<any>
  systemLanes: any[]
  formValues: {
    lanes: string[]
  }
}

// Component tối ưu với React.memo để tránh re-render không cần thiết
const LanesSection = React.memo(
  ({ form, systemLanes, formValues }: LanesSectionProps) => {
    const [selectedSystemLanes, setSelectedSystemLanes] = useState<string[]>([])
    const [selectedAllowedLanes, setSelectedAllowedLanes] = useState<string[]>(
      [],
    )

    // Memoize computed values để tránh re-calculate mỗi lần render
    const allowedLanes = React.useMemo(() => {
      return systemLanes.filter((lane: any) =>
        formValues.lanes.includes(lane.id),
      )
    }, [systemLanes, formValues.lanes])

    const availableSystemLanes = React.useMemo(() => {
      return systemLanes.filter(
        (lane: any) => !formValues.lanes.includes(lane.id),
      )
    }, [systemLanes, formValues.lanes])

    // Memoize handlers với useCallback
    const handleSelectAllSystemLanes = useCallback(() => {
      setSelectedSystemLanes(availableSystemLanes.map((lane: any) => lane.id))
    }, [availableSystemLanes])

    const handleSelectAllAllowedLanes = useCallback(() => {
      setSelectedAllowedLanes(formValues.lanes)
    }, [formValues.lanes])

    const handleSystemLaneClick = useCallback((laneId: string) => {
      setSelectedSystemLanes((prev) =>
        prev.includes(laneId)
          ? prev.filter((id) => id !== laneId)
          : [...prev, laneId],
      )
    }, [])

    const handleAllowedLaneClick = useCallback((laneId: string) => {
      setSelectedAllowedLanes((prev) =>
        prev.includes(laneId)
          ? prev.filter((id) => id !== laneId)
          : [...prev, laneId],
      )
    }, [])

    const moveToAllowed = useCallback(() => {
      const currentAllowed = formValues.lanes
      const newAllowed = [...currentAllowed, ...selectedSystemLanes]
      form.setValue('attributes.lanes' as any, newAllowed)
      setSelectedSystemLanes([])
    }, [form, formValues.lanes, selectedSystemLanes])

    const moveToSystem = useCallback(() => {
      const currentAllowed = formValues.lanes
      const newAllowed = currentAllowed.filter(
        (id) => !selectedAllowedLanes.includes(id),
      )
      form.setValue('attributes.lanes' as any, newAllowed)
      setSelectedAllowedLanes([])
    }, [form, formValues.lanes, selectedAllowedLanes])

    return (
      <div className="space-y-2">
        <p className="text-sm font-bold text-gray-700">Làn</p>
        <div className="flex gap-x-2">
          {/* Làn trong hệ thống */}
          <div className="border w-full">
            <div className="flex items-center justify-between border-b p-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAllSystemLanes}
              >
                Chọn tất cả
              </Button>
              <h4 className="font-medium text-sm">Làn trong hệ thống</h4>
            </div>
            <div className="p-2 h-52 space-y-2 overflow-y-auto">
              <Input placeholder="Tìm kiếm" />
              {availableSystemLanes.map((lane: any) => (
                <div
                  key={lane.id}
                  className={`flex items-center space-x-2 p-1 rounded cursor-pointer ${
                    selectedSystemLanes.includes(lane.id)
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleSystemLaneClick(lane.id)}
                >
                  <span className="text-sm">{lane.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col items-center justify-center space-y-2 w-min">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={moveToAllowed}
              disabled={selectedSystemLanes.length === 0}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={moveToSystem}
              disabled={selectedAllowedLanes.length === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* Làn được cho phép */}
          <div className="border w-full">
            <div className="flex items-center justify-between border-b p-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAllAllowedLanes}
              >
                Chọn tất cả
              </Button>
              <h4 className="font-medium text-sm">Làn được cho phép</h4>
            </div>
            <div className="p-2 h-52 space-y-2 overflow-y-auto">
              <Input placeholder="Tìm kiếm" />
              {allowedLanes.map((lane: any) => (
                <div
                  key={lane.id}
                  className={`flex items-center space-x-2 p-1 rounded cursor-pointer ${
                    selectedAllowedLanes.includes(lane.id)
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleAllowedLaneClick(lane.id)}
                >
                  <span className="text-sm">{lane.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  },
)

LanesSection.displayName = 'LanesSection'

export default LanesSection
