/*
 * ⚠️ QUAN TRỌNG - FIELD SYNC FIX:
 *
 * File này đã được fix để đảm bảo TẤT CẢ form fields sync chính xác với API khi submit.
 *
 * VẤN ĐỀ TRƯỚC KHI FIX:
 * - React Hook Form không sync được nested field paths trong complex objects
 * - form.reset() không work với deeply nested structures
 * - Một số field hiển thị đúng UI nhưng submit giá trị sai
 *
 * SOLUTION ĐÃ ÁP DỤNG:
 * 1. Thay thế form.reset() bằng individual form.setValue() cho từng field
 * 2. Sử dụng form.watch() + explicit form.setValue() trong FormField render
 * 3. Force sync tất cả field values trước khi submit
 *
 * ⚠️ CẢNH BÁO: KHÔNG XÓA HOẶC THAY ĐỔI:
 * - Submit handler force sync section
 * - Individual setValue calls trong useEffect
 * - form.watch() + form.setValue() pattern trong FormField renders
 *
 * Nếu cần sửa, hãy test kỹ để đảm bảo tất cả field sync đúng với API!
 */

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as React from 'react'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Info,
  InfoIcon,
  Minus,
  Plus,
  Trash,
} from 'lucide-react'
import type { Resolver } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useLanes } from '@/hooks/useParkingDevices'
import {
  useIdentityGroupById,
  useIdentityGroupsForSelect,
} from '@/hooks/useIdentityGroups'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Interfaces
export interface PenaltyConfig {
  minutes: number
  value: number
}

export interface ChargeBlock {
  minutes: number
  value: number
}

export interface ChargeConfig {
  from: string | null
  to: string | null
  blocks: Array<ChargeBlock>
}

export interface IdentityGroupFormData {
  id?: string
  name: string
  code: string
  vehicleType: number
  enabled: boolean
  copyFromGroup?: string
  attributes: {
    'charge.penalties': Array<PenaltyConfig>
    'charge.blocks': Array<ChargeConfig>
    'charge.type': string
    'charge.full_day_amount': number
    'charge.apply_max_range_in_hours': number
    'charge.free_in_minutes': number
    'renewal.charge': number
    exit_by_loop: boolean
    entry_by_loop: boolean
    'plate_number.validation.level': string
    'plate_number.validation.method': string
    lanes: Array<string>
    type: string
  }
}

const TYPE_OPTIONS = [
  { value: 'MONTHLY', label: 'Tháng' },
  { value: 'DAILY', label: 'Ngày' },
  { value: 'VIP', label: 'VIP' },
]

const VEHICLE_TYPE_OPTIONS = [
  { value: 0, label: 'Ô tô' },
  { value: 1, label: 'Xe máy' },
  { value: 2, label: 'Xe đạp' },
]

const PLATE_VALIDATION_LEVEL_OPTIONS = [
  { value: 'EXACTLY', label: 'Chính xác' },
  { value: 'APPROXIMATELY', label: 'Gần đúng' },
  { value: 'NONE', label: 'Không kiểm tra' },
]

const PLATE_VALIDATION_METHOD_OPTIONS = [
  { value: 'ENTRY_PLATE_NUMBER', label: 'Chỉ so sánh biển số vào' },
  { value: 'SYSTEM_PLATE_NUMBER', label: 'Chỉ so sánh biển số phương tiện' },
  { value: 'BOTH', label: 'So sánh tất cả' },
]

const CHARGE_TYPE_OPTIONS = [
  { value: 'TIME_INTERVAL', label: 'Khoảng thời gian' },
  { value: 'TIME_RANGE', label: 'Phạm vi thời gian' },
]

// Thêm schema validation
const formSchema = z.object({
  name: z
    .string()
    .min(1, 'Vui lòng nhập tên')
    .max(100, 'Tên không được vượt quá 100 ký tự'),
  code: z
    .string()
    .min(1, 'Vui lòng nhập mã')
    .max(50, 'Mã không được vượt quá 50 ký tự'),
  vehicleType: z
    .number()
    .min(0, 'Loại phương tiện không hợp lệ')
    .max(2, 'Loại phương tiện không hợp lệ'),
  enabled: z.boolean(),
  copyFromGroup: z.string().optional(),
  attributes: z.object({
    'charge.penalties': z
      .array(
        z.object({
          minutes: z.number().min(0, 'Số phút phải >= 0'),
          value: z.number().min(0, 'Mức phạt phải >= 0'),
        }),
      )
      .min(1, 'Phải có ít nhất 1 mức phạt'),
    'charge.blocks': z
      .array(
        z.object({
          from: z.string().nullable(),
          to: z.string().nullable(),
          blocks: z
            .array(
              z.object({
                minutes: z.number().min(1, 'Số phút phải > 0'),
                value: z.number().min(0, 'Phí phải >= 0'),
              }),
            )
            .min(1, 'Phải có ít nhất 1 block thời gian'),
        }),
      )
      .min(1, 'Phải có ít nhất 1 cấu hình charge'),
    'charge.type': z.enum(['TIME_INTERVAL', 'TIME_RANGE'], {
      errorMap: () => ({ message: 'Loại charge không hợp lệ' }),
    }),
    'charge.full_day_amount': z.number().min(0, 'Phí full day phải >= 0'),
    'charge.apply_max_range_in_hours': z.number().min(0, 'Số giờ phải >= 0'),
    'charge.free_in_minutes': z.number().min(0, 'Số phút miễn phí phải >= 0'),
    'renewal.charge': z.number().min(0, 'Phí gia hạn phải >= 0'),
    exit_by_loop: z.boolean(),
    entry_by_loop: z.boolean(),
    'plate_number.validation.level': z.enum(
      ['EXACTLY', 'APPROXIMATELY', 'NONE'],
      {
        errorMap: () => ({ message: 'Mức độ so sánh không hợp lệ' }),
      },
    ),
    'plate_number.validation.method': z.enum(
      ['ENTRY_PLATE_NUMBER', 'SYSTEM_PLATE_NUMBER', 'BOTH'],
      {
        errorMap: () => ({ message: 'Cách thức so sánh không hợp lệ' }),
      },
    ),
    lanes: z.array(z.string()).optional(),
    type: z.enum(['MONTHLY', 'DAILY', 'VIP'], {
      errorMap: () => ({ message: 'Loại nhóm không hợp lệ' }),
    }),
  }),
})

// Function để parse API data thành form data
const parseApiDataToForm = (apiData: any): Partial<IdentityGroupFormData> => {
  if (!apiData) return {}

  let attributesMap: any = {}

  if (apiData.attributes) {
    // Check if attributes is array (API format) or object (already parsed)
    if (Array.isArray(apiData.attributes)) {
      // Handle array format (from API)
      apiData.attributes.forEach((attr: any) => {
        // Parse JSON values back to objects
        if (
          attr.code === 'charge.penalties' ||
          attr.code === 'charge.blocks' ||
          attr.code === 'lanes'
        ) {
          try {
            attributesMap[attr.code] = JSON.parse(attr.value)
          } catch {
            attributesMap[attr.code] =
              attr.code === 'lanes'
                ? []
                : attr.code === 'charge.penalties'
                  ? [{ minutes: 0, value: 0 }]
                  : [
                      {
                        from: null,
                        to: null,
                        blocks: [{ minutes: 60, value: 0 }],
                      },
                    ]
          }
        } else {
          // Convert string values to appropriate types
          if (attr.code === 'exit_by_loop' || attr.code === 'entry_by_loop') {
            attributesMap[attr.code] =
              attr.value === 'true' || attr.value === true
          } else if (
            attr.code === 'charge.full_day_amount' ||
            attr.code === 'charge.apply_max_range_in_hours' ||
            attr.code === 'charge.free_in_minutes' ||
            attr.code === 'renewal.charge'
          ) {
            attributesMap[attr.code] =
              typeof attr.value === 'number'
                ? attr.value
                : Number(attr.value) || 0
          } else {
            attributesMap[attr.code] = attr.value
          }
        }
      })
    } else {
      // Handle object format (already parsed attributes)
      attributesMap = apiData.attributes
    }
  }

  const result = {
    id: apiData.id,
    name: apiData.name || '',
    code: apiData.code || '',
    vehicleType: apiData.vehicleType || 0,
    enabled: apiData.enabled ?? true,
    attributes: {
      'charge.penalties': attributesMap['charge.penalties'] || [
        { minutes: 0, value: 0 },
      ],
      'charge.blocks': attributesMap['charge.blocks'] || [
        {
          from: null,
          to: null,
          blocks: [{ minutes: 60, value: 0 }],
        },
      ],
      'charge.type': attributesMap['charge.type'] || 'TIME_INTERVAL',
      'charge.full_day_amount': attributesMap['charge.full_day_amount'] || 0,
      'charge.apply_max_range_in_hours':
        attributesMap['charge.apply_max_range_in_hours'] || 0,
      'charge.free_in_minutes': attributesMap['charge.free_in_minutes'] || 0,
      'renewal.charge': attributesMap['renewal.charge'] || 0,
      exit_by_loop: attributesMap['exit_by_loop'] || false,
      entry_by_loop: attributesMap['entry_by_loop'] || false,
      'plate_number.validation.level':
        attributesMap['plate_number.validation.level'] || 'EXACTLY',
      'plate_number.validation.method':
        attributesMap['plate_number.validation.method'] || 'BOTH',
      lanes: attributesMap['lanes'] || [],
      type: attributesMap['type'] || 'MONTHLY',
    },
  }

  return result
}

// Function để transform form data thành API format
const transformFormToApiData = (
  formData: IdentityGroupFormData,
  id?: string,
) => {
  const attributes = [
    {
      code: 'plate_number.validation.level',
      value: formData.attributes['plate_number.validation.level'],
    },
    {
      code: 'plate_number.validation.method',
      value: formData.attributes['plate_number.validation.method'],
    },
    {
      code: 'type',
      value: formData.attributes.type,
    },
    {
      code: 'exit_by_loop',
      value: formData.attributes.exit_by_loop, // Keep as boolean for API demo compatibility
    },
    {
      code: 'entry_by_loop',
      value: formData.attributes.entry_by_loop, // Keep as boolean for API demo compatibility
    },
    {
      code: 'lanes',
      value: JSON.stringify(formData.attributes.lanes),
    },
    {
      code: 'charge.penalties',
      value: JSON.stringify(formData.attributes['charge.penalties']),
    },
    {
      code: 'charge.blocks',
      value: JSON.stringify(formData.attributes['charge.blocks']),
    },
    {
      code: 'charge.type',
      value: formData.attributes['charge.type'],
    },
    {
      code: 'charge.full_day_amount',
      value: formData.attributes['charge.full_day_amount'], // Keep as number for API demo compatibility
    },
    {
      code: 'charge.apply_max_range_in_hours',
      value: formData.attributes['charge.apply_max_range_in_hours'], // Keep as number for API demo compatibility
    },
    {
      code: 'charge.free_in_minutes',
      value: formData.attributes['charge.free_in_minutes'], // Keep as number for API demo compatibility
    },
    {
      code: 'renewal.charge',
      value: formData.attributes['renewal.charge'], // Keep as number for API demo compatibility
    },
  ]

  const result: any = {
    name: formData.name.trim(),
    code: formData.code.trim(),
    vehicleType: formData.vehicleType,
    enabled: formData.enabled,
    attributes,
  }

  // Add id for update requests (to match web demo format)
  if (id) {
    result.id = id
  }

  return result
}

const getDefaultFormValues = (group?: any) => {
  if (group) {
    // Nếu có data từ API, parse nó về form format
    return parseApiDataToForm(group)
  }

  // Default values cho form mới
  const defaultValues = {
    name: '',
    code: '',
    vehicleType: 0,
    enabled: true,
    copyFromGroup: '',
    attributes: {
      'charge.penalties': [{ minutes: 0, value: 0 }],
      'charge.blocks': [
        {
          from: null,
          to: null,
          blocks: [{ minutes: 60, value: 0 }],
        },
      ],
      'charge.type': 'TIME_INTERVAL',
      'charge.full_day_amount': 0,
      'charge.apply_max_range_in_hours': 0,
      'charge.free_in_minutes': 0,
      'renewal.charge': 0,
      exit_by_loop: false,
      entry_by_loop: false,
      'plate_number.validation.level': 'EXACTLY',
      'plate_number.validation.method': 'BOTH',
      lanes: [],
      type: 'MONTHLY',
    },
  }

  return defaultValues
}

// Thêm NumberInput component helper ngay sau imports
const NumberInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input> & {
    value: number | string
    onChange: (value: number | string) => void
  }
>(({ value, onChange, ...props }, ref) => {
  return (
    <Input
      ref={ref}
      type="number"
      value={value === 0 ? '' : value}
      onChange={(e) => {
        const inputValue = e.target.value
        if (inputValue === '') {
          onChange('')
        } else {
          const numValue = Number(inputValue)
          if (!isNaN(numValue)) {
            onChange(numValue)
          }
        }
      }}
      {...props}
    />
  )
})

NumberInput.displayName = 'NumberInput'

export default function IdentityGroupFormView({
  initialData,
  onSubmit,
  onCancel,
  loading,
}: {
  initialData?: Partial<IdentityGroupFormData>
  onSubmit: (data: IdentityGroupFormData, id?: string) => void
  onCancel: () => void
  loading?: boolean
}) {
  const form = useForm<IdentityGroupFormData>({
    resolver: zodResolver(formSchema) as Resolver<IdentityGroupFormData>,
    defaultValues: getDefaultFormValues() as IdentityGroupFormData,
    mode: 'onChange',
  })

  // Hooks để lấy dữ liệu
  const { data: lanesData } = useLanes()
  const { data: identityGroupsData } = useIdentityGroupsForSelect()

  // State cho làn
  const [selectedSystemLanes, setSelectedSystemLanes] = React.useState<
    Array<string>
  >([])
  const [selectedAllowedLanes, setSelectedAllowedLanes] = React.useState<
    Array<string>
  >([])

  // State cho copy fee structure
  const [copyFromGroupId, setCopyFromGroupId] = React.useState<string>('')

  // Hook để lấy dữ liệu group được chọn để copy
  const { data: copyFromGroupData } = useIdentityGroupById(copyFromGroupId)

  // Lấy danh sách làn
  const systemLanes = lanesData || []
  const allowedLanes = systemLanes.filter((lane: any) =>
    (form.watch('attributes.lanes') || []).includes(lane.id),
  )

  // ⚠️ CRITICAL useEffect: KHÔNG XÓA HOẶC SỬA useEffect NÀY!
  // Reset form khi initialData thay đổi - sử dụng individual setValue thay vì form.reset()
  // để fix React Hook Form sync issues với nested field paths
  React.useEffect(() => {
    if (initialData) {
      const formValues = getDefaultFormValues(initialData)

      // Reset các field cơ bản trước
      form.setValue('name', formValues.name || '')
      form.setValue('code', formValues.code || '')
      form.setValue('vehicleType', formValues.vehicleType || 0)
      form.setValue('enabled', formValues.enabled ?? true)

      // ⚠️ QUAN TRỌNG: Set các nested attributes riêng lẻ với individual setValue
      // KHÔNG THAY ĐỔI cách này vì form.reset() không work với nested paths
      if (formValues.attributes) {
        form.setValue(
          'attributes.charge.free_in_minutes' as any,
          formValues.attributes['charge.free_in_minutes'] || 0,
        )
        form.setValue(
          'attributes.renewal.charge' as any,
          formValues.attributes['renewal.charge'] || 0,
        )
        form.setValue(
          'attributes.charge.type' as any,
          formValues.attributes['charge.type'] || 'TIME_INTERVAL',
        )
        form.setValue(
          'attributes.charge.full_day_amount' as any,
          formValues.attributes['charge.full_day_amount'],
        )
        form.setValue(
          'attributes.charge.apply_max_range_in_hours' as any,
          formValues.attributes['charge.apply_max_range_in_hours'] || 0,
        )
        form.setValue(
          'attributes.charge.penalties' as any,
          formValues.attributes['charge.penalties'] || [
            { minutes: 0, value: 0 },
          ],
        )
        form.setValue(
          'attributes.charge.blocks' as any,
          formValues.attributes['charge.blocks'] || [
            { from: null, to: null, blocks: [{ minutes: 60, value: 0 }] },
          ],
        )
        form.setValue(
          'attributes.exit_by_loop' as any,
          formValues.attributes.exit_by_loop || false,
        )
        form.setValue(
          'attributes.entry_by_loop' as any,
          formValues.attributes.entry_by_loop || false,
        )
        form.setValue(
          'attributes.plate_number.validation.level' as any,
          formValues.attributes['plate_number.validation.level'] || 'EXACTLY',
        )
        form.setValue(
          'attributes.plate_number.validation.method' as any,
          formValues.attributes['plate_number.validation.method'] || 'BOTH',
        )
        form.setValue(
          'attributes.lanes' as any,
          formValues.attributes.lanes || [],
        )
        form.setValue(
          'attributes.type' as any,
          formValues.attributes.type || 'MONTHLY',
        )
      }

      // Force re-render
      setTimeout(() => {
        form.trigger()
      }, 100)
    }
  }, [initialData, form])

  // Đảm bảo TIME_INTERVAL section và penalties hiển thị ngay khi tạo mới
  React.useEffect(() => {
    if (!initialData) {
      // Đảm bảo "Khoảng thời gian" hiển thị ngay từ đầu
      setTimeout(() => {
        form.setValue('attributes.charge.type' as any, 'TIME_INTERVAL')
        form.setValue('attributes.charge.blocks' as any, [
          {
            from: null,
            to: null,
            blocks: [{ minutes: 60, value: 0 }],
          },
        ])
        // Đảm bảo penalties có ít nhất 1 item mặc định
        form.setValue('attributes.charge.penalties' as any, [
          { minutes: 0, value: 0 },
        ])
      }, 100)
    }
  }, [initialData, form])

  // Đảm bảo penalties luôn có ít nhất 1 item
  React.useEffect(() => {
    const currentPenalties =
      (form.watch('attributes.charge.penalties') as Array<PenaltyConfig>) || []
    if (currentPenalties.length === 0) {
      form.setValue('attributes.charge.penalties' as any, [
        { minutes: 0, value: 0 },
      ])
    }
  }, [form.watch('attributes.charge.penalties')])

  // Xử lý khi thay đổi charge.type
  React.useEffect(() => {
    const chargeType = form.watch('attributes.charge.type')
    const currentBlocks =
      (form.getValues('attributes.charge.blocks') as any) || []

    if (chargeType === 'TIME_INTERVAL') {
      // TIME_INTERVAL: 1 block với from: null, to: null
      if (
        !currentBlocks[0] ||
        currentBlocks[0].from !== null ||
        currentBlocks[0].to !== null
      ) {
        const timeIntervalBlocks = [
          {
            from: null,
            to: null,
            blocks: currentBlocks[0]?.blocks || [{ minutes: 60, value: 0 }],
          },
        ]
        form.setValue('attributes.charge.blocks' as any, timeIntervalBlocks)
      }
    } else if (chargeType === 'TIME_RANGE') {
      // TIME_RANGE: Nhiều block với from, to là thời gian cụ thể
      if (!currentBlocks[0]?.from || !currentBlocks[0]?.to) {
        const timeRangeBlocks = [
          {
            from: '00:00:00',
            to: '23:59:59',
            blocks: currentBlocks[0]?.blocks || [{ minutes: 60, value: 0 }],
          },
        ]
        form.setValue('attributes.charge.blocks' as any, timeRangeBlocks)
      }
    }
  }, [form.watch('attributes.charge.type'), form])

  // Xử lý copy fee structure từ group khác
  React.useEffect(() => {
    if (copyFromGroupData && copyFromGroupId) {
      // Parse dữ liệu từ API response
      const parsedData = parseApiDataToForm(copyFromGroupData)

      if (parsedData.attributes) {
        // Copy các cấu hình phí (chỉ copy phần attributes liên quan đến phí)
        form.setValue(
          'attributes.charge.free_in_minutes' as any,
          parsedData.attributes['charge.free_in_minutes'] || 0,
        )
        form.setValue(
          'attributes.renewal.charge' as any,
          parsedData.attributes['renewal.charge'] || 0,
        )
        form.setValue(
          'attributes.charge.type' as any,
          parsedData.attributes['charge.type'] || 'TIME_INTERVAL',
        )
        form.setValue(
          'attributes.charge.full_day_amount' as any,
          parsedData.attributes['charge.full_day_amount'] || 0,
        )
        form.setValue(
          'attributes.charge.apply_max_range_in_hours' as any,
          parsedData.attributes['charge.apply_max_range_in_hours'] || 0,
        )
        form.setValue(
          'attributes.charge.penalties' as any,
          parsedData.attributes['charge.penalties'] || [
            { minutes: 0, value: 0 },
          ],
        )
        form.setValue(
          'attributes.charge.blocks' as any,
          parsedData.attributes['charge.blocks'] || [
            { from: null, to: null, blocks: [{ minutes: 60, value: 0 }] },
          ],
        )
      }

      // Keep the selected value visible so user can see what they selected
      // Don't reset the selection after copying

      // Show success notification
      toast.success(
        `Đã sao chép cấu hình phí từ nhóm "${copyFromGroupData.name}"`,
        {
          description: 'Cấu hình phí đã được áp dụng vào form hiện tại',
        },
      )
    }
  }, [copyFromGroupData, copyFromGroupId, form])

  // Hàm xử lý penalties
  const addPenalty = () => {
    const currentPenalties = form.getValues(
      'attributes.charge.penalties',
    ) as Array<PenaltyConfig>
    form.setValue('attributes.charge.penalties' as any, [
      ...currentPenalties,
      { minutes: 0, value: 0 },
    ])
  }

  const removePenalty = (index: number) => {
    const currentPenalties = form.getValues(
      'attributes.charge.penalties',
    ) as Array<PenaltyConfig>
    if (currentPenalties.length > 1) {
      form.setValue(
        'attributes.charge.penalties' as any,
        currentPenalties.filter((_, i) => i !== index),
      )
    }
  }

  // Hàm xử lý charge blocks
  const addTimeBlock = (rangeIndex: number) => {
    const currentBlocks =
      (form.getValues('attributes.charge.blocks') as any) || []
    const newBlocks = [...currentBlocks]
    if (newBlocks[rangeIndex]) {
      newBlocks[rangeIndex].blocks.push({ minutes: 60, value: 0 })
    }
    form.setValue('attributes.charge.blocks' as any, newBlocks)
  }

  const removeTimeBlock = (rangeIndex: number, blockIndex: number) => {
    const currentBlocks =
      (form.getValues('attributes.charge.blocks') as any) || []
    const newBlocks = [...currentBlocks]
    if (newBlocks[rangeIndex]?.blocks?.length > 1) {
      newBlocks[rangeIndex].blocks = newBlocks[rangeIndex].blocks.filter(
        (_: any, i: number) => i !== blockIndex,
      )
    }
    form.setValue('attributes.charge.blocks' as any, newBlocks)
  }

  const addTimeRange = () => {
    const currentBlocks =
      (form.getValues('attributes.charge.blocks') as any) || []
    const newBlocks = [
      ...currentBlocks,
      {
        from: '00:00:00',
        to: '23:59:59',
        blocks: [{ minutes: 60, value: 0 }],
      },
    ]
    form.setValue('attributes.charge.blocks' as any, newBlocks)
  }

  const removeTimeRange = (index: number) => {
    const currentBlocks =
      (form.getValues('attributes.charge.blocks') as any) || []
    if (currentBlocks.length > 1) {
      form.setValue(
        'attributes.charge.blocks' as any,
        currentBlocks.filter((_: any, i: number) => i !== index),
      )
    }
  }

  // Hàm xử lý chuyển làn
  const moveToAllowed = () => {
    const currentAllowed = form.getValues('attributes.lanes') || []
    const newAllowed = [...currentAllowed, ...selectedSystemLanes]
    form.setValue('attributes.lanes' as any, newAllowed)
    setSelectedSystemLanes([])
  }

  const moveToSystem = () => {
    const currentAllowed = form.getValues('attributes.lanes') || []
    const newAllowed = currentAllowed.filter(
      (id) => !selectedAllowedLanes.includes(id),
    )
    form.setValue('attributes.lanes' as any, newAllowed)
    setSelectedAllowedLanes([])
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onCancel} className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold text-gray-900">
            {initialData?.name ? 'Chỉnh sửa' : 'Thêm mới'} nhóm định danh
          </h1>
        </div>
      </div>

      {/* Form Content */}
      <div className="w-full p-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) => {
              // ⚠️ CRITICAL: KHÔNG XÓA HOẶC SỬA PHẦN NÀY!
              // Force sync các giá trị latest từ form state để đảm bảo tất cả fields sync chính xác khi submit
              // Đây là fix cho React Hook Form không sync được nested field paths trong complex objects
              const latestData = {
                ...data,
                attributes: {
                  ...data.attributes,
                  name: data.name.trim(),
                  code: data.code.trim(),
                  'charge.free_in_minutes':
                    form.getValues('attributes.charge.free_in_minutes') ?? 0,
                  'renewal.charge':
                    form.getValues('attributes.renewal.charge') ?? 0,
                  'charge.type': form.getValues('attributes.charge.type'),
                  'charge.full_day_amount':
                    form.getValues('attributes.charge.full_day_amount') ?? 0,
                  'charge.apply_max_range_in_hours':
                    form.getValues(
                      'attributes.charge.apply_max_range_in_hours',
                    ) ?? 0,
                  'plate_number.validation.level':
                    form.getValues(
                      'attributes.plate_number.validation.level',
                    ) || 'EXACTLY',
                  'plate_number.validation.method':
                    form.getValues(
                      'attributes.plate_number.validation.method',
                    ) || 'BOTH',
                  type: form.getValues('attributes.type') || 'MONTHLY',
                  exit_by_loop:
                    form.getValues('attributes.exit_by_loop') ?? false,
                  entry_by_loop:
                    form.getValues('attributes.entry_by_loop') ?? false,
                  lanes: form.getValues('attributes.lanes') ?? [],
                  'charge.penalties': form.getValues(
                    'attributes.charge.penalties',
                  ) ?? [{ minutes: 0, value: 0 }],
                  'charge.blocks': form.getValues(
                    'attributes.charge.blocks',
                  ) ?? [
                    {
                      from: null,
                      to: null,
                      blocks: [{ minutes: 60, value: 0 }],
                    },
                  ],
                },
              }

              const apiData = transformFormToApiData(
                latestData as IdentityGroupFormData,
                initialData?.id as string,
              )
              onSubmit(apiData, initialData?.id as string)
            })}
            className="p-6 bg-white rounded-lg shadow-sm"
            autoComplete="off"
          >
            <div className="border-b flex gap-x-10">
              <div className="border-r pr-10 space-y-6 flex-1 pb-6">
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
                          <Input
                            {...field}
                            placeholder="Nhập tên nhóm định danh"
                            className={
                              form.formState.errors.name ? 'border-red-500' : ''
                            }
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-sm" />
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
                          <Input
                            {...field}
                            placeholder="Nhập mã nhóm định danh"
                            className={
                              form.formState.errors.code ? 'border-red-500' : ''
                            }
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-sm" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Type and Vehicle Type */}
                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="attributes.type"
                    render={({ field }) => {
                      const currentValue =
                        form.watch('attributes.type') || 'MONTHLY'
                      return (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-gray-700">
                            Loại
                          </FormLabel>
                          <FormControl>
                            <RadioGroup
                              value={currentValue}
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
                      )
                    }}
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
                            onValueChange={(value) =>
                              field.onChange(Number(value))
                            }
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
                {/* ⚠️ FIXED FIELDS: 2 plate validation fields đã được fix để sync chính xác.
                      KHÔNG THAY ĐỔI form.watch() và form.setValue() pattern! */}
                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="attributes.plate_number.validation.level"
                    render={({ field }) => {
                      const currentValue =
                        form.watch(
                          'attributes.plate_number.validation.level',
                        ) || 'EXACTLY'
                      return (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-gray-700">
                            Mức độ so sánh biển
                          </FormLabel>
                          <FormControl>
                            <RadioGroup
                              value={currentValue}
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
                      )
                    }}
                  />

                  <FormField
                    control={form.control}
                    name="attributes.plate_number.validation.method"
                    render={({ field }) => {
                      const currentValue =
                        form.watch(
                          'attributes.plate_number.validation.method',
                        ) || 'BOTH'
                      return (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-gray-700">
                            Cách thức so sánh
                          </FormLabel>
                          <FormControl>
                            <RadioGroup
                              value={currentValue}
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
                      )
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Auto Recognition Loop */}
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
                                checked={field.value}
                                onCheckedChange={field.onChange}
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
                                checked={form.watch('attributes.exit_by_loop')}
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

                  {/* Phí gia hạn */}
                  <FormField
                    control={form.control}
                    name="attributes.renewal.charge"
                    render={({ field }) => {
                      const currentValue = form.watch(
                        'attributes.renewal.charge',
                      )
                      return (
                        <FormItem>
                          <FormLabel className="text-sm font-bold text-gray-700 w-full">
                            Phí gia hạn phương tiện mỗi 30 ngày:{' '}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <InfoIcon className="size-4 text-gray-500" />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <p className="text-sm font-medium">
                                  Hệ thống sẽ áp dụng mức phí này cho các phương
                                  tiện thuộc nhóm khách hàng sử dụng tính năng
                                  gia hạn tự động
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </FormLabel>
                          <FormControl>
                            <NumberInput
                              type="number"
                              value={currentValue}
                              onChange={field.onChange}
                              placeholder="0"
                              className={
                                form.formState.errors.attributes?.[
                                  'renewal.charge'
                                ]
                                  ? 'border-red-500'
                                  : ''
                              }
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-sm" />
                        </FormItem>
                      )
                    }}
                  />
                </div>
                {/* Làn Section */}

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
                          onClick={() => {
                            const availableLanes = systemLanes.filter(
                              (lane: any) =>
                                !(
                                  form.watch('attributes.lanes') || []
                                ).includes(lane.id),
                            )
                            setSelectedSystemLanes(
                              availableLanes.map((lane: any) => lane.id),
                            )
                          }}
                        >
                          Chọn tất cả
                        </Button>
                        <h4 className="font-medium text-sm">
                          Làn trong hệ thống
                        </h4>
                      </div>
                      <div className="p-2 h-52 space-y-2 overflow-y-auto">
                        <Input placeholder="Tìm kiếm" />
                        {systemLanes
                          .filter(
                            (lane: any) =>
                              !(form.watch('attributes.lanes') || []).includes(
                                lane.id,
                              ),
                          )
                          .map((lane: any) => (
                            <div
                              key={lane.id}
                              className={`flex items-center space-x-2 p-1 rounded cursor-pointer ${
                                selectedSystemLanes.includes(lane.id)
                                  ? 'bg-blue-50 border border-blue-200'
                                  : 'hover:bg-gray-50'
                              }`}
                              onClick={() => {
                                if (selectedSystemLanes.includes(lane.id)) {
                                  setSelectedSystemLanes((prev) =>
                                    prev.filter((id) => id !== lane.id),
                                  )
                                } else {
                                  setSelectedSystemLanes((prev) => [
                                    ...prev,
                                    lane.id,
                                  ])
                                }
                              }}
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
                          onClick={() => {
                            const allowedLaneIds =
                              form.watch('attributes.lanes') || []
                            setSelectedAllowedLanes(allowedLaneIds)
                          }}
                        >
                          Chọn tất cả
                        </Button>
                        <h4 className="font-medium text-sm">
                          Làn được cho phép
                        </h4>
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
                            onClick={() => {
                              if (selectedAllowedLanes.includes(lane.id)) {
                                setSelectedAllowedLanes((prev) =>
                                  prev.filter((id) => id !== lane.id),
                                )
                              } else {
                                setSelectedAllowedLanes((prev) => [
                                  ...prev,
                                  lane.id,
                                ])
                              }
                            }}
                          >
                            <span className="text-sm">{lane.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-6 pb-6">
                {/* Sao chép cấu hình phí */}
                <FormField
                  control={form.control}
                  name="copyFromGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">
                        Sao chép cấu hình phí từ nhóm khác
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value)
                            if (value) {
                              setCopyFromGroupId(value)
                            }
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {identityGroupsData?.map((group: any) => (
                              <SelectItem key={group.id} value={group.id}>
                                {group.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Số phút được miễn phí */}
                {/* ⚠️ FIXED FIELD: Field này đã được fix để sync chính xác với API.
                      KHÔNG THAY ĐỔI pattern: form.watch() + form.setValue() trong onChange */}
                <FormField
                  control={form.control}
                  name="attributes.charge.free_in_minutes"
                  render={({ field }) => {
                    const currentValue = form.watch(
                      'attributes.charge.free_in_minutes',
                    )
                    return (
                      <FormItem>
                        <FormLabel className="text-sm font-bold text-gray-700">
                          Số phút được miễn phí
                        </FormLabel>
                        <FormControl>
                          <NumberInput
                            value={currentValue}
                            onChange={field.onChange}
                            className={`h-10 ${form.formState.errors.attributes?.['charge.free_in_minutes'] ? 'border-red-500' : ''}`}
                            placeholder="0"
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-sm" />
                      </FormItem>
                    )
                  }}
                />

                {/* Cách tính phí theo */}
                {/* ⚠️ FIXED FIELD: RadioGroup field đã được fix để sync.
                      KHÔNG XÓA: form.watch() và form.setValue() trong onValueChange */}
                <FormField
                  control={form.control}
                  name="attributes.charge.type"
                  render={({ field }) => {
                    const currentValue =
                      form.watch('attributes.charge.type') || 'TIME_INTERVAL'
                    return (
                      <FormItem className="flex items-center">
                        <FormLabel className="text-sm font-bold text-gray-700">
                          Cách tính phí theo:
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            value={currentValue}
                            onValueChange={(value) => {
                              field.onChange(value)
                              form.setValue(
                                'attributes.charge.type' as any,
                                value,
                              )
                            }}
                            className="flex gap-4"
                          >
                            {CHARGE_TYPE_OPTIONS.map((option) => (
                              <div
                                key={option.value}
                                className="flex items-center space-x-2"
                              >
                                <RadioGroupItem
                                  value={option.value}
                                  id={`charge-type-${option.value}`}
                                />
                                <Label
                                  htmlFor={`charge-type-${option.value}`}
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
                    )
                  }}
                />

                {/* Cấu hình thời gian */}
                <div className="space-y-4">
                  {/* Nếu là TIME_RANGE, hiển thị 2 field bổ sung */}
                  {form.watch('attributes.charge.type') === 'TIME_RANGE' && (
                    <>
                      <div className="space-y-4">
                        {/* ⚠️ FIXED FIELDS: 2 field TIME_RANGE này đã được fix để sync với API.
                                KHÔNG THAY ĐỔI pattern sync này! */}
                        <FormField
                          control={form.control}
                          name="attributes.charge.full_day_amount"
                          render={({ field }) => {
                            const currentValue = form.watch(
                              'attributes.charge.full_day_amount',
                            )
                            return (
                              <FormItem className="flex">
                                <FormLabel className="text-sm font-bold text-gray-700 min-w-96">
                                  Phí áp dụng cho tất cả các phạm vi thời gian{' '}
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="size-4 text-gray-400" />
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      className="max-w-xs"
                                    >
                                      <p className="text-sm font-medium">
                                        Chỉ áp dụng cho cách tính phí theo phạm
                                        vi thời gian và phải có 2 phạm vi trở
                                        lên
                                        <br />
                                        Hệ thống sẽ lấy giá trị nhỏ nhất giữa
                                        cấu hình này và phí gửi xe thực trong
                                        các khoảng thời gian đó
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                  :
                                </FormLabel>
                                <FormControl>
                                  <NumberInput
                                    type="number"
                                    value={currentValue}
                                    onChange={field.onChange}
                                    placeholder="0"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )
                          }}
                        />
                        <FormField
                          control={form.control}
                          name="attributes.charge.apply_max_range_in_hours"
                          render={({ field }) => {
                            const currentValue =
                              form.watch(
                                'attributes.charge.apply_max_range_in_hours',
                              ) || 0
                            return (
                              <FormItem className="flex">
                                <FormLabel className="text-sm font-bold text-gray-700 min-w-96">
                                  Số giờ tối đa chỉ tính tiền khung giờ gửi lâu
                                  nhất
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="size-4 text-gray-400" />
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      className="max-w-xs"
                                    >
                                      <p className="text-sm font-medium">
                                        Chỉ áp dụng cho cách tính phí theo phạm
                                        vi thời gian và phải có 2 phạm vi trở
                                        lên
                                        <br />
                                        Hệ thống chỉ tính tiền trong khung giờ
                                        gửi xe lâu nhất khi tổng thời gian gửi
                                        xe không vượt qua số giờ mà người dùng
                                        cấu hình
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                  :
                                </FormLabel>
                                <FormControl className="w-full">
                                  <div className="flex gap-2">
                                    <NumberInput
                                      type="number"
                                      value={currentValue}
                                      onChange={field.onChange}
                                      placeholder="0"
                                    />
                                    <span className="flex items-center text-sm text-gray-500">
                                      Giờ
                                    </span>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )
                          }}
                        />
                      </div>

                      {/* Text mô tả cho TIME_RANGE */}
                      <p className="text-sm font-medium text-[#006c9c]">
                        Thiết lập phạm vi thời gian và mức phí tương ứng. Khuyến
                        nghị là thiết lập phạm vi thời gian cho toàn bộ chu kỳ
                        24 giờ. Không áp dụng phí nếu không định nghĩa phạm vi
                        thời gian.
                      </p>
                    </>
                  )}

                  {/* Xử lý TIME_INTERVAL vs TIME_RANGE */}
                  {(form.watch('attributes.charge.type') || 'TIME_INTERVAL') ===
                  'TIME_INTERVAL' ? (
                    // TIME_INTERVAL: Chỉ 1 block với from: null, to: null
                    <div className="space-y-1">
                      {/* Khoảng đầu tiên - luôn có */}
                      <div className="grid grid-cols-2 gap-8">
                        <div className="flex items-center">
                          <p className="text-sm min-w-44 font-bold text-gray-700 whitespace-nowrap">
                            Khoảng đầu tiên:
                          </p>
                          <div className="flex gap-2 w-full">
                            <NumberInput
                              type="number"
                              value={
                                ((form.watch(
                                  'attributes.charge.blocks',
                                ) as any) || [])[0]?.blocks?.[0]?.minutes || 60
                              }
                              onChange={(value) => {
                                const currentBlocks =
                                  (form.getValues(
                                    'attributes.charge.blocks',
                                  ) as any) || []
                                const newBlocks = [...currentBlocks]
                                if (newBlocks[0]?.blocks?.[0]) {
                                  newBlocks[0].blocks[0].minutes = Number(value)
                                }
                                form.setValue(
                                  'attributes.charge.blocks' as any,
                                  newBlocks,
                                )
                              }}
                              placeholder="60"
                            />
                            <span className="flex items-center text-sm text-gray-500">
                              Phút
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <p className="text-sm font-bold text-gray-700">
                            Phí:
                          </p>
                          <NumberInput
                            type="number"
                            value={
                              ((form.watch(
                                'attributes.charge.blocks',
                              ) as any) || [])[0]?.blocks?.[0]?.value
                            }
                            onChange={(value) => {
                              const currentBlocks =
                                (form.getValues(
                                  'attributes.charge.blocks',
                                ) as any) || []
                              const newBlocks = [...currentBlocks]
                              if (newBlocks[0]?.blocks?.[0]) {
                                newBlocks[0].blocks[0].value = Number(value)
                              }
                              form.setValue(
                                'attributes.charge.blocks' as any,
                                newBlocks,
                              )
                            }}
                            placeholder="0"
                          />

                          {/* Nút + chỉ hiển thị khi chưa có khoảng tiếp theo */}
                          {
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addTimeBlock(0)}
                              className={`bg-blue-500 hover:bg-blue-600 text-white cursor-pointer ${
                                ((form.watch(
                                  'attributes.charge.blocks',
                                ) as any) || [])[0]?.blocks?.length === 1
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              }`}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          }
                        </div>
                      </div>

                      {/* Khoảng tiếp theo - chỉ hiển thị khi có */}
                      {((form.watch('attributes.charge.blocks') as any) ||
                        [])[0]?.blocks?.length > 1 && (
                        <div className="grid grid-cols-2 gap-8">
                          <div className="flex items-center">
                            <p className="text-sm min-w-44 font-bold text-gray-700 whitespace-nowrap">
                              Khoảng tiếp theo:
                            </p>
                            <div className="flex gap-2 w-full">
                              <NumberInput
                                type="number"
                                value={
                                  ((form.watch(
                                    'attributes.charge.blocks',
                                  ) as any) || [])[0]?.blocks?.[1]?.minutes
                                }
                                onChange={(value) => {
                                  const currentBlocks =
                                    (form.getValues(
                                      'attributes.charge.blocks',
                                    ) as any) || []
                                  const newBlocks = [...currentBlocks]
                                  if (newBlocks[0]?.blocks?.[1]) {
                                    newBlocks[0].blocks[1].minutes =
                                      Number(value)
                                  }
                                  form.setValue(
                                    'attributes.charge.blocks' as any,
                                    newBlocks,
                                  )
                                }}
                                placeholder="60"
                              />
                              <span className="flex items-center text-sm text-gray-500">
                                Phút
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2 items-center">
                            <p className="text-sm font-bold text-gray-700">
                              Phí:
                            </p>
                            <div className="flex gap-2 w-full">
                              <NumberInput
                                type="number"
                                value={
                                  ((form.watch(
                                    'attributes.charge.blocks',
                                  ) as any) || [])[0]?.blocks?.[1]?.value
                                }
                                onChange={(value) => {
                                  const currentBlocks =
                                    (form.getValues(
                                      'attributes.charge.blocks',
                                    ) as any) || []
                                  const newBlocks = [...currentBlocks]
                                  if (newBlocks[0]?.blocks?.[1]) {
                                    newBlocks[0].blocks[1].value = Number(value)
                                  }
                                  form.setValue(
                                    'attributes.charge.blocks' as any,
                                    newBlocks,
                                  )
                                }}
                                placeholder="0"
                                className="h-10"
                              />
                            </div>
                            {/* Nút - để xóa khoảng tiếp theo */}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeTimeBlock(0, 1)}
                              className="bg-red-500 hover:bg-red-600 text-white cursor-pointer"
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    // TIME_RANGE: Nhiều block với from, to là thời gian cụ thể
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-sm">Phạm vi thời gian</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addTimeRange}
                          className="cursor-pointer border-dashed"
                        >
                          <Plus className="h-4 w-4" />
                          Thêm phạm vi
                        </Button>
                      </div>
                      <div className="space-y-6">
                        {(
                          (form.watch('attributes.charge.blocks') as any) || []
                        ).map((range: any, rangeIndex: number) => (
                          <div
                            key={rangeIndex}
                            className="border-b pb-6 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-sm">
                                Phạm vi {rangeIndex + 1}
                              </p>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removeTimeRange(rangeIndex)}
                                disabled={
                                  (
                                    (form.watch(
                                      'attributes.charge.blocks',
                                    ) as any) || []
                                  ).length <= 1
                                }
                                className="border-dashed cursor-pointer border-red-400 hover:border-red-200 hover:bg-transparen"
                              >
                                <Trash className="h-4 w-4 text-red-400" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="flex gap-2 items-center">
                                <p className="text-sm font-bold text-gray-700 min-w-32">
                                  Từ:
                                </p>
                                <Input
                                  type="time"
                                  value={
                                    range.from ? range.from.substring(0, 5) : ''
                                  }
                                  onChange={(e) => {
                                    const currentBlocks =
                                      (form.getValues(
                                        'attributes.charge.blocks',
                                      ) as any) || []
                                    const newBlocks = [...currentBlocks]
                                    if (newBlocks[rangeIndex]) {
                                      newBlocks[rangeIndex].from =
                                        e.target.value + ':00'
                                    }
                                    form.setValue(
                                      'attributes.charge.blocks' as any,
                                      newBlocks,
                                    )
                                  }}
                                />
                              </div>
                              <div className="flex items-center">
                                <p className="text-sm font-bold min-w-12 text-gray-700">
                                  Đến:
                                </p>
                                <Input
                                  type="time"
                                  value={
                                    range.to ? range.to.substring(0, 5) : ''
                                  }
                                  onChange={(e) => {
                                    const currentBlocks =
                                      (form.getValues(
                                        'attributes.charge.blocks',
                                      ) as any) || []
                                    const newBlocks = [...currentBlocks]
                                    if (newBlocks[rangeIndex]) {
                                      newBlocks[rangeIndex].to =
                                        e.target.value + ':59'
                                    }
                                    form.setValue(
                                      'attributes.charge.blocks' as any,
                                      newBlocks,
                                    )
                                  }}
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              {/* Khoảng đầu tiên - luôn có */}
                              <div className="grid grid-cols-2 gap-4">
                                <div className="flex gap-2 items-center">
                                  <p className="text-sm font-bold min-w-32 text-gray-700">
                                    Khoảng đầu tiên
                                  </p>
                                  <div className="flex gap-2 w-full">
                                    <NumberInput
                                      type="number"
                                      value={range.blocks?.[0]?.minutes || 0}
                                      onChange={(value) => {
                                        const currentBlocks =
                                          (form.getValues(
                                            'attributes.charge.blocks',
                                          ) as any) || []
                                        const newBlocks = [...currentBlocks]
                                        if (
                                          newBlocks[rangeIndex]?.blocks?.[0]
                                        ) {
                                          newBlocks[
                                            rangeIndex
                                          ].blocks[0].minutes = Number(value)
                                        }
                                        form.setValue(
                                          'attributes.charge.blocks' as any,
                                          newBlocks,
                                        )
                                      }}
                                      placeholder="60"
                                      className="h-10"
                                    />
                                    <span className="flex items-center text-sm text-gray-500">
                                      Phút
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center">
                                  <p className="text-sm font-bold text-gray-700 min-w-12">
                                    Phí:
                                  </p>
                                  <div className="flex gap-2 w-full">
                                    <NumberInput
                                      type="number"
                                      value={range.blocks?.[0]?.value}
                                      onChange={(value) => {
                                        const currentBlocks =
                                          (form.getValues(
                                            'attributes.charge.blocks',
                                          ) as any) || []
                                        const newBlocks = [...currentBlocks]
                                        if (
                                          newBlocks[rangeIndex]?.blocks?.[0]
                                        ) {
                                          newBlocks[
                                            rangeIndex
                                          ].blocks[0].value = Number(value)
                                        }
                                        form.setValue(
                                          'attributes.charge.blocks' as any,
                                          newBlocks,
                                        )
                                      }}
                                      placeholder="0"
                                    />
                                    {/* Nút + chỉ hiển thị khi chưa có khoảng tiếp theo */}
                                    {range.blocks?.length === 1 && (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => addTimeBlock(rangeIndex)}
                                        className="bg-blue-500 hover:bg-blue-600 text-white"
                                      >
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Khoảng tiếp theo - chỉ hiển thị khi có */}
                              {range.blocks?.length > 1 && (
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-bold min-w-32 text-gray-700">
                                      Khoảng tiếp theo
                                    </p>
                                    <div className="flex gap-2 w-full">
                                      <NumberInput
                                        type="number"
                                        value={range.blocks?.[1]?.minutes || 0}
                                        onChange={(value) => {
                                          const currentBlocks =
                                            (form.getValues(
                                              'attributes.charge.blocks',
                                            ) as any) || []
                                          const newBlocks = [...currentBlocks]
                                          if (
                                            newBlocks[rangeIndex]?.blocks?.[1]
                                          ) {
                                            newBlocks[
                                              rangeIndex
                                            ].blocks[1].minutes = Number(value)
                                          }
                                          form.setValue(
                                            'attributes.charge.blocks' as any,
                                            newBlocks,
                                          )
                                        }}
                                        placeholder="60"
                                      />
                                      <span className="flex items-center text-sm text-gray-500">
                                        Phút
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center">
                                    <p className="text-sm font-bold text-gray-700 min-w-12">
                                      Phí:
                                    </p>
                                    <div className="flex gap-2 w-full">
                                      <NumberInput
                                        type="number"
                                        value={range.blocks?.[1]?.value}
                                        onChange={(value) => {
                                          const currentBlocks =
                                            (form.getValues(
                                              'attributes.charge.blocks',
                                            ) as any) || []
                                          const newBlocks = [...currentBlocks]
                                          if (
                                            newBlocks[rangeIndex]?.blocks?.[1]
                                          ) {
                                            newBlocks[
                                              rangeIndex
                                            ].blocks[1].value = Number(value)
                                          }
                                          form.setValue(
                                            'attributes.charge.blocks' as any,
                                            newBlocks,
                                          )
                                        }}
                                        placeholder="0"
                                      />
                                      {/* Nút - để xóa khoảng tiếp theo */}
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          removeTimeBlock(rangeIndex, 1)
                                        }
                                        className="bg-red-500 hover:bg-red-600 text-white cursor-pointer"
                                      >
                                        <Minus className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cấu hình phạt */}
                <div className="space-y-2">
                  <p className="text-sm font-bold flex items-center gap-x-1 text-gray-900">
                    Cấu hình phạt quá thời gian quy định
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="size-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs">
                        <p className="text-sm font-medium">
                          Áp dụng phí khi thời gian gửi xe vượt quá thời lượng
                          quy định, ví dụ sau 300 phút sẽ bị tính thêm chi phí.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </p>

                  <div className="space-y-6">
                    {(
                      (form.watch('attributes.charge.penalties') as any) || [
                        { minutes: 0, value: 0 },
                      ]
                    ).map((penalty: any, index: number) => (
                      <div key={index} className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex gap-2 items-center">
                            <p className="text-sm text-red-500 font-medium">
                              {'>'}
                            </p>
                            <NumberInput
                              type="number"
                              value={penalty.minutes}
                              onChange={(value) => {
                                const currentPenalties =
                                  (form.getValues(
                                    'attributes.charge.penalties',
                                  ) as any) || []
                                const newPenalties = [...currentPenalties]
                                newPenalties[index].minutes = Number(value)
                                form.setValue(
                                  'attributes.charge.penalties' as any,
                                  newPenalties,
                                )
                              }}
                              placeholder="0"
                            />
                            <span className="text-sm text-gray-600">Phút</span>
                          </div>
                        </div>
                        <div>
                          <div className="flex gap-2 items-center">
                            <span className="text-sm text-gray-700 font-bold whitespace-nowrap">
                              Mức phạt:
                            </span>
                            <NumberInput
                              type="number"
                              value={penalty.value}
                              onChange={(value) => {
                                const currentPenalties =
                                  (form.getValues(
                                    'attributes.charge.penalties',
                                  ) as any) || []
                                const newPenalties = [...currentPenalties]
                                newPenalties[index].value = Number(value)
                                form.setValue(
                                  'attributes.charge.penalties' as any,
                                  newPenalties,
                                )
                              }}
                              placeholder="0"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removePenalty(index)}
                              disabled={
                                (
                                  (form.watch(
                                    'attributes.charge.penalties',
                                  ) as any) || [{ minutes: 0, value: 0 }]
                                ).length <= 1
                              }
                              className="text-gray-500 hover:text-gray-700"
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Nút thêm mức phạt trong khung nét đứt */}
                    <div className="border-1 border-dashed rounded-lg">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={addPenalty}
                        className="w-full hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                      >
                        <Plus className="size-4" />
                        Thêm mức phạt
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Submit Buttons */}
            <div className="flex justify-end gap-3 pt-6">
              <Button
                type="button"
                variant="destructive"
                onClick={onCancel}
                disabled={loading}
                className="cursor-pointer"
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                disabled={loading || !form.formState.isValid}
                className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
              >
                {loading ? 'Đang lưu...' : 'Lưu'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
