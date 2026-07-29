import React from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  TYPE_OPTIONS,
  VEHICLE_TYPE_OPTIONS,
  PLATE_VALIDATION_LEVEL_OPTIONS,
  PLATE_VALIDATION_METHOD_OPTIONS,
} from './types'

interface BasicInfoSectionProps {
  form: UseFormReturn<any>
  formValues: {
    type: string
    plateValidationLevel: string
    plateValidationMethod: string
    entryByLoop: boolean
    exitByLoop: boolean
  }
}

// Component tối ưu với React.memo để tránh re-render không cần thiết
const BasicInfoSection = React.memo(
  ({ form, formValues }: BasicInfoSectionProps) => {
    return (
      <div className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  <span className="text-red-400">*</span>Tên
                </FormLabel>
                <FormControl>
                  <Input {...field} required />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  <span className="text-red-400">*</span>Mã
                </FormLabel>
                <FormControl>
                  <Input {...field} required />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Type and Vehicle Type */}
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="attributes.type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  Loại
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    value={formValues.type}
                    onValueChange={(value) => {
                      field.onChange(value)
                      form.setValue('attributes.type' as any, value)
                    }}
                    className="flex gap-4 mt-2"
                  >
                    {TYPE_OPTIONS.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`type-${option.value}`}
                        />
                        <Label
                          htmlFor={`type-${option.value}`}
                          className="text-sm cursor-pointer"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vehicleType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  Loại phương tiện
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    value={field.value?.toString() || '0'}
                    onValueChange={(value) => field.onChange(Number(value))}
                    className="flex gap-4 mt-2"
                  >
                    {VEHICLE_TYPE_OPTIONS.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option.value.toString()}
                          id={`vehicle-${option.value}`}
                        />
                        <Label
                          htmlFor={`vehicle-${option.value}`}
                          className="text-sm cursor-pointer"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Plate Validation Settings */}
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="attributes.plate_number.validation.level"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  Mức độ so sánh biển
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    value={formValues.plateValidationLevel}
                    onValueChange={(value) => {
                      field.onChange(value)
                      form.setValue(
                        'attributes.plate_number.validation.level' as any,
                        value,
                      )
                    }}
                  >
                    {PLATE_VALIDATION_LEVEL_OPTIONS.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`level-${option.value}`}
                        />
                        <Label
                          htmlFor={`level-${option.value}`}
                          className="text-sm cursor-pointer"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="attributes.plate_number.validation.method"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  Cách thức so sánh
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    value={formValues.plateValidationMethod}
                    onValueChange={(value) => {
                      field.onChange(value)
                      form.setValue(
                        'attributes.plate_number.validation.method' as any,
                        value,
                      )
                    }}
                  >
                    {PLATE_VALIDATION_METHOD_OPTIONS.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-center space-x-2"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`method-${option.value}`}
                        />
                        <Label
                          htmlFor={`method-${option.value}`}
                          className="text-sm cursor-pointer"
                        >
                          {option.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Auto Recognition Loop Settings */}
        <div className="grid grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="attributes.entry_by_loop"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-bold text-gray-700">
                  Tự động sử dụng loop để nhận dạng biển số
                </FormLabel>
                <FormControl>
                  <div className="flex gap-6 mt-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="entry-loop"
                        checked={formValues.entryByLoop}
                        onCheckedChange={(checked) => {
                          field.onChange(checked)
                          form.setValue(
                            'attributes.entry_by_loop',
                            checked as boolean,
                          )
                        }}
                      />
                      <Label
                        htmlFor="entry-loop"
                        className="text-sm cursor-pointer"
                      >
                        Khi vào
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="exit-loop"
                        checked={formValues.exitByLoop}
                        onCheckedChange={(checked) =>
                          form.setValue(
                            'attributes.exit_by_loop',
                            checked as boolean,
                          )
                        }
                      />
                      <Label
                        htmlFor="exit-loop"
                        className="text-sm cursor-pointer"
                      >
                        Khi ra
                      </Label>
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-2">
            <p className="text-sm font-bold text-gray-700">
              Phí gia hạn phương tiện mỗi 30 ngày
            </p>
            <Input required placeholder="0" />
          </div>
        </div>
      </div>
    )
  },
)

BasicInfoSection.displayName = 'BasicInfoSection'

export default BasicInfoSection
