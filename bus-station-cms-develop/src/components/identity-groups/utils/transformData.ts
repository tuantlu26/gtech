import type { IdentityGroupFormData } from '../types'

// Function để transform form data thành API format
export const transformFormToApiData = (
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
    name: formData.name,
    code: formData.code,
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
