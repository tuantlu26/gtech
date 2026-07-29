import React, { useCallback, useEffect, useState } from 'react'
import { MapPin } from 'lucide-react'
import { PlaceSelector } from '../bus-schedules/PlaceSelector'
import type {
  BusDropoff,
  CreateBusDropoffRequest,
} from '@/types/bus-dropoff.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CustomModal } from '@/components/ui/custom-modal'
import { TimeInput } from '@/components/ui/time-input'
import {
  useCreateBusDropoff,
  useUpdateBusDropoff,
} from '@/hooks/useBusDropoffs'
import { formatInputPrice, parsePrice } from '@/utils/currencyFormatter'

interface BusDropoffModalProps {
  isOpen: boolean
  onClose: () => void
  dropoff?: BusDropoff | null
  busId: string
  scheduleId: string
}

// Interface để định nghĩa các lỗi validation
interface ValidationErrors {
  arrival_place_id?: string
  duration_minutes?: string
  ticket_price?: string
}

export const BusDropoffModal = React.memo<BusDropoffModalProps>(
  ({ isOpen, onClose, dropoff, busId, scheduleId }) => {
    const [formData, setFormData] = useState<CreateBusDropoffRequest>({
      arrival_place_id: 0,
      location_name: '',
      duration_minutes: 0,
      ticket_price: 0,
      dropoff_order: 1,
    })

    // State để lưu giá trị hiển thị của input giá vé
    const [priceDisplay, setPriceDisplay] = useState<string>('')
    // State để lưu giá trị thời gian dạng HH:mm
    const [timeValue, setTimeValue] = useState<string>('00:00')
    // State để lưu các lỗi validation
    const [errors, setErrors] = useState<ValidationErrors>({})

    const createMutation = useCreateBusDropoff()
    const updateMutation = useUpdateBusDropoff()

    // Hàm validate form data
    const validateForm = useCallback((): ValidationErrors => {
      const newErrors: ValidationErrors = {}

      if (!formData.arrival_place_id) {
        newErrors.arrival_place_id = 'Vui lòng chọn địa điểm'
      }

      if (!formData.duration_minutes) {
        newErrors.duration_minutes = 'Vui lòng nhập thời gian di chuyển'
      }

      if (!formData.ticket_price) {
        newErrors.ticket_price = 'Vui lòng nhập giá vé'
      }

      return newErrors
    }, [formData])

    // Hàm clear lỗi khi user thay đổi field
    const clearFieldError = useCallback((field: keyof ValidationErrors) => {
      setErrors((prev) => {
        if (prev[field]) {
          const { [field]: removed, ...rest } = prev
          return rest
        }
        return prev
      })
    }, [])

    // Hàm chuyển đổi từ số phút sang định dạng HH:mm với format tự động
    const minutesToTimeString = useCallback((minutes: number) => {
      if (minutes < 60) {
        // Nếu nhỏ hơn 60 phút, hiển thị dạng 0:XX
        return `0:${minutes.toString().padStart(2, '0')}`
      }
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
    }, [])

    // Hàm chuyển đổi từ định dạng HH:mm sang số phút
    const timeStringToMinutes = useCallback((timeString: string) => {
      const [hours, minutes] = timeString.split(':').map(Number)
      return hours * 60 + minutes
    }, [])

    // Reset form khi mở modal (fix bug clear data)
    useEffect(() => {
      if (isOpen) {
        // Clear errors khi mở modal
        setErrors({})

        if (dropoff) {
          // Edit mode: load data từ dropoff
          setTimeValue(minutesToTimeString(dropoff.duration_minutes))
          setFormData({
            arrival_place_id: dropoff.arrival_place_id,
            location_name: dropoff.location_name || '',
            duration_minutes: dropoff.duration_minutes,
            ticket_price: dropoff.ticket_price,
            dropoff_order: dropoff.dropoff_order,
          })
          // Format giá vé hiện tại để hiển thị
          setPriceDisplay(formatInputPrice(dropoff.ticket_price.toString()))
        } else {
          // Create mode: clear form hoàn toàn
          setTimeValue('00:00')
          setFormData({
            arrival_place_id: 0,
            location_name: '',
            duration_minutes: 0,
            ticket_price: 0,
            dropoff_order: 1,
          })
          setPriceDisplay('')
        }
      }
    }, [isOpen, dropoff, minutesToTimeString])

    const handleInputChange = useCallback(
      (field: keyof CreateBusDropoffRequest, value: string | number) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        // Clear lỗi khi user bắt đầu nhập
        if (field in errors) {
          clearFieldError(field as keyof ValidationErrors)
        }
      },
      [errors, clearFieldError],
    )

    // Handler cho thay đổi thời gian
    const handleTimeChange = useCallback(
      (newTimeValue: string) => {
        setTimeValue(newTimeValue)
        const totalMinutes = timeStringToMinutes(newTimeValue)
        handleInputChange('duration_minutes', totalMinutes)
      },
      [handleInputChange, timeStringToMinutes],
    )

    // Handler riêng cho input giá vé với format tự động
    const handlePriceChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value
        const formattedValue = formatInputPrice(inputValue)
        const numericValue = parsePrice(formattedValue)

        setPriceDisplay(formattedValue)
        handleInputChange('ticket_price', numericValue)
      },
      [handleInputChange],
    )

    const handleSubmit = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault()

        // Validate form và hiển thị lỗi nếu có
        const validationErrors = validateForm()
        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors)
          return
        }

        try {
          // Đảm bảo ticket_price được gửi dạng số nguyên không có định dạng
          const submitData = {
            ...formData,
            ticket_price: parsePrice(priceDisplay), // Chuyển về số nguyên thuần
          }

          if (dropoff) {
            await updateMutation.mutateAsync({
              busId,
              scheduleId,
              dropoffId: dropoff.id,
              data: submitData,
            })
          } else {
            await createMutation.mutateAsync({
              busId,
              scheduleId,
              data: submitData,
            })
          }
          onClose()
        } catch (error) {
          console.error('Error saving dropoff:', error)
        }
      },
      [
        validateForm,
        dropoff,
        formData,
        priceDisplay,
        updateMutation,
        createMutation,
        busId,
        scheduleId,
        onClose,
      ],
    )

    const isLoading = createMutation.isPending || updateMutation.isPending

    return (
      <CustomModal
        isOpen={isOpen}
        onClose={onClose}
        title={
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {dropoff ? 'Chỉnh sửa điểm dừng' : 'Thêm điểm dừng mới'}
          </div>
        }
        contentClassName="flex flex-col h-full p-0"
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6">
          <form className="space-y-6">
            <div className="space-y-2 relative">
              <Label>
                Địa điểm <span className="text-red-500">*</span>
              </Label>
              <PlaceSelector
                value={formData.arrival_place_id || null}
                onValueChange={(value) =>
                  handleInputChange('arrival_place_id', value || 0)
                }
                placeholder="Chọn địa điểm"
              />
              {errors.arrival_place_id && (
                <p className="absolute -bottom-5 left-0 text-red-500 text-xs bg-white px-1 rounded shadow-sm border border-red-200 z-10">
                  {errors.arrival_place_id}
                </p>
              )}
            </div>

            <div className="space-y-2 relative">
              <Label>Tên điểm dừng</Label>
              <Input
                value={formData.location_name}
                onChange={(e) =>
                  handleInputChange('location_name', e.target.value)
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 pb-10 relative">
                <TimeInput
                  value={timeValue}
                  onChange={handleTimeChange}
                  label="Thời gian di chuyển"
                  required
                />
                {errors.duration_minutes && (
                  <p className="absolute -bottom-0 left-0 text-red-500 text-xs bg-white px-1 rounded shadow-sm border border-red-200 z-10">
                    {errors.duration_minutes}
                  </p>
                )}
              </div>

              <div className="space-y-2 relative">
                <Label>
                  Giá vé (VNĐ) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="text"
                  value={priceDisplay}
                  onChange={handlePriceChange}
                  placeholder="0"
                  required
                />
                {errors.ticket_price && (
                  <p className="absolute -bottom-0 left-0 text-red-500 text-xs bg-white px-1 rounded shadow-sm border border-red-200 z-10">
                    {errors.ticket_price}
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Fixed Buttons at bottom */}
        <div className="flex-shrink-0 bg-white border-t px-6 py-2">
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="button" onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? 'Đang xử lý...' : dropoff ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </div>
        </div>
      </CustomModal>
    )
  },
)

BusDropoffModal.displayName = 'BusDropoffModal'
