import React, { useCallback } from 'react'
import { Input } from './input'
import { Label } from './label'

interface TimeInputProps {
  value: string // format "HH:mm"
  onChange: (value: string) => void
  label?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

export const TimeInput = React.memo<TimeInputProps>(
  ({ value, onChange, label, required, disabled, className }) => {
    // Tách giờ và phút từ value
    const [hours, minutes] = value.split(':').map(Number)

    // Handler cho thay đổi giờ - cho phép giờ > 24
    const handleHoursChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value
        // Cho phép input rỗng hoặc xóa 0
        if (inputValue === '') {
          const currentMinutes = minutes || 0
          const newTime = `0:${currentMinutes.toString().padStart(2, '0')}`
          onChange(newTime)
          return
        }

        const newHours = parseInt(inputValue) || 0
        // Không giới hạn giờ tối đa, chỉ đảm bảo >= 0
        const clampedHours = Math.max(0, newHours)
        const currentMinutes = minutes || 0
        const newTime = `${clampedHours.toString().padStart(2, '0')}:${currentMinutes.toString().padStart(2, '0')}`
        onChange(newTime)
      },
      [minutes, onChange],
    )

    // Handler cho thay đổi phút
    const handleMinutesChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value
        // Cho phép input rỗng hoặc xóa 0
        if (inputValue === '') {
          const currentHours = hours || 0
          const newTime = `${currentHours.toString().padStart(2, '0')}:0`
          onChange(newTime)
          return
        }

        const newMinutes = parseInt(inputValue) || 0
        const clampedMinutes = Math.max(0, Math.min(59, newMinutes))
        const currentHours = hours || 0
        const newTime = `${currentHours.toString().padStart(2, '0')}:${clampedMinutes.toString().padStart(2, '0')}`
        onChange(newTime)
      },
      [hours, onChange],
    )

    return (
      <div className={`space-y-2 ${className || ''}`}>
        {label && (
          <Label>
            {label} {required && <span className="text-red-500">*</span>}
          </Label>
        )}
        <div className="flex gap-2">
          <div className="w-16">
            <Input
              type="number"
              min="0"
              value={hours === 0 ? '' : hours} // Cho phép xóa số 0
              onChange={handleHoursChange}
              disabled={disabled}
              className="text-center [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
              placeholder="00"
            />
            <div className="text-xs text-muted-foreground text-center mt-1">
              Giờ
            </div>
          </div>
          <div className="text-lg font-semibold text-muted-foreground">:</div>
          <div className="w-16">
            <Input
              type="number"
              min="0"
              max="59"
              value={minutes === 0 ? '' : minutes} // Cho phép xóa số 0
              onChange={handleMinutesChange}
              disabled={disabled}
              className="text-center [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]"
              placeholder="00"
            />
            <div className="text-xs text-muted-foreground text-center mt-1">
              Phút
            </div>
          </div>
        </div>
      </div>
    )
  },
)

TimeInput.displayName = 'TimeInput'
