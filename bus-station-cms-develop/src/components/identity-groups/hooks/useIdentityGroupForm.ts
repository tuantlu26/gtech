import { useForm } from 'react-hook-form'
import { useCallback, useMemo } from 'react'
import type { IdentityGroupFormData } from '../types'

// Helper functions cho form data transformation
const parseApiDataToForm = (apiData: any): Partial<IdentityGroupFormData> => {
  if (!apiData) return {}

  let attributesMap: any = {}

  if (apiData.attributes) {
    if (Array.isArray(apiData.attributes)) {
      apiData.attributes.forEach((attr: any) => {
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
      attributesMap = apiData.attributes
    }
  }

  return {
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
}

const getDefaultFormValues = (group?: any) => {
  if (group) {
    return parseApiDataToForm(group)
  }

  return {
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
}

export const useIdentityGroupForm = (initialData?: any) => {
  const form = useForm({
    defaultValues: getDefaultFormValues(),
  })

  // Memoize form values để giảm re-render
  const formValues = useMemo(() => {
    return {
      chargeType: form.watch('attributes.charge.type') || 'TIME_INTERVAL',
      chargeBlocks: form.watch('attributes.charge.blocks') || [],
      chargePenalties: form.watch('attributes.charge.penalties') || [
        { minutes: 0, value: 0 },
      ],
      lanes: form.watch('attributes.lanes') || [],
      freeMinutes: form.watch('attributes.charge.free_in_minutes') || 0,
      renewalCharge: form.watch('attributes.renewal.charge') || 0,
      fullDayAmount: form.watch('attributes.charge.full_day_amount') || 0,
      maxRangeHours:
        form.watch('attributes.charge.apply_max_range_in_hours') || 0,
      plateValidationLevel:
        form.watch('attributes.plate_number.validation.level') || 'EXACTLY',
      plateValidationMethod:
        form.watch('attributes.plate_number.validation.method') || 'BOTH',
      type: form.watch('attributes.type') || 'MONTHLY',
      entryByLoop: form.watch('attributes.entry_by_loop') || false,
      exitByLoop: form.watch('attributes.exit_by_loop') || false,
    }
  }, [
    form.watch('attributes.charge.type'),
    form.watch('attributes.charge.blocks'),
    form.watch('attributes.charge.penalties'),
    form.watch('attributes.lanes'),
    form.watch('attributes.charge.free_in_minutes'),
    form.watch('attributes.renewal.charge'),
    form.watch('attributes.charge.full_day_amount'),
    form.watch('attributes.charge.apply_max_range_in_hours'),
    form.watch('attributes.plate_number.validation.level'),
    form.watch('attributes.plate_number.validation.method'),
    form.watch('attributes.type'),
    form.watch('attributes.entry_by_loop'),
    form.watch('attributes.exit_by_loop'),
  ])

  // Memoize handlers để tránh re-render
  const handlers = useMemo(
    () => ({
      // Penalty handlers
      addPenalty: () => {
        const currentPenalties = form.getValues(
          'attributes.charge.penalties',
        ) as any[]
        form.setValue('attributes.charge.penalties' as any, [
          ...currentPenalties,
          { minutes: 0, value: 0 },
        ])
      },

      removePenalty: (index: number) => {
        const currentPenalties = form.getValues(
          'attributes.charge.penalties',
        ) as any[]
        if (currentPenalties.length > 1) {
          form.setValue(
            'attributes.charge.penalties' as any,
            currentPenalties.filter((_, i) => i !== index),
          )
        }
      },

      // Time block handlers
      addTimeBlock: (rangeIndex: number) => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        const newBlocks = [...currentBlocks]
        if (newBlocks[rangeIndex]) {
          newBlocks[rangeIndex].blocks.push({ minutes: 60, value: 0 })
        }
        form.setValue('attributes.charge.blocks' as any, newBlocks)
      },

      removeTimeBlock: (rangeIndex: number, blockIndex: number) => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        const newBlocks = [...currentBlocks]
        if (newBlocks[rangeIndex]?.blocks?.length > 1) {
          newBlocks[rangeIndex].blocks = newBlocks[rangeIndex].blocks.filter(
            (_: any, i: number) => i !== blockIndex,
          )
        }
        form.setValue('attributes.charge.blocks' as any, newBlocks)
      },

      addTimeRange: () => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        const newBlocks = [
          ...currentBlocks,
          {
            from: '00:00:00',
            to: '23:59:59',
            blocks: [{ minutes: 60, value: 0 }],
          },
        ]
        form.setValue('attributes.charge.blocks' as any, newBlocks)
      },

      removeTimeRange: (index: number) => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        if (currentBlocks.length > 1) {
          form.setValue(
            'attributes.charge.blocks' as any,
            currentBlocks.filter((_: any, i: number) => i !== index),
          )
        }
      },

      // Field update handlers
      updatePenalty: (
        index: number,
        field: 'minutes' | 'value',
        value: number,
      ) => {
        const currentPenalties = form.getValues(
          'attributes.charge.penalties',
        ) as any[]
        const newPenalties = [...currentPenalties]
        newPenalties[index][field] = value
        form.setValue('attributes.charge.penalties' as any, newPenalties)
      },

      updateTimeBlock: (
        rangeIndex: number,
        blockIndex: number,
        field: 'minutes' | 'value',
        value: number,
      ) => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        const newBlocks = [...currentBlocks]
        if (newBlocks[rangeIndex]?.blocks?.[blockIndex]) {
          newBlocks[rangeIndex].blocks[blockIndex][field] = value
        }
        form.setValue('attributes.charge.blocks' as any, newBlocks)
      },

      updateTimeRange: (
        rangeIndex: number,
        field: 'from' | 'to',
        value: string,
      ) => {
        const currentBlocks = form.getValues(
          'attributes.charge.blocks',
        ) as any[]
        const newBlocks = [...currentBlocks]
        if (newBlocks[rangeIndex]) {
          newBlocks[rangeIndex][field] =
            field === 'from' ? value + ':00' : value + ':59'
        }
        form.setValue('attributes.charge.blocks' as any, newBlocks)
      },
    }),
    [form],
  )

  // Reset form khi initialData thay đổi
  const resetForm = useCallback(() => {
    if (initialData) {
      const formValues = getDefaultFormValues(initialData)

      // Reset basic fields
      form.setValue('name', formValues.name || '')
      form.setValue('code', formValues.code || '')
      form.setValue('vehicleType', formValues.vehicleType || 0)
      form.setValue('enabled', formValues.enabled ?? true)

      // Reset attributes
      if (formValues.attributes) {
        Object.entries(formValues.attributes).forEach(([key, value]) => {
          form.setValue(`attributes.${key}` as any, value)
        })
      }

      // Force re-render
      setTimeout(() => {
        form.trigger()
      }, 100)
    }
  }, [initialData, form])

  return {
    form,
    formValues,
    handlers,
    resetForm,
  }
}
