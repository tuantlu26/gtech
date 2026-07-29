import { useQuery } from '@tanstack/react-query'
import { DeviceService } from '@/lib/parking-service/services/device.service'
import type { DeviceSearchRequest } from '@/lib/parking-service/types'

const deviceServiceInstance = new DeviceService()

/**
 * Hook lấy danh sách devices với search và filter từ parking service
 * @param searchRequest - Criteria tìm kiếm
 * @param enabled - Enable/disable query
 * @returns UseQueryResult<DeviceSearchResponse>
 */
export const useDevicesWithSearch = (
  searchRequest: DeviceSearchRequest,
  enabled: boolean = true,
) => {
  return useQuery({
    queryKey: ['parking-devices', searchRequest],
    queryFn: () => deviceServiceInstance.searchDevices(searchRequest),
    enabled,
  })
}

/**
 * Hook lấy thông tin device theo ID từ parking service
 * @param id - Device ID
 * @param enabled - Enable/disable query
 * @returns UseQueryResult<Device>
 */
export const useDeviceWithSearch = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['parking-device', id],
    queryFn: () => deviceServiceInstance.getDeviceById(id),
    enabled: enabled && !!id,
  })
}

/**
 * Hook lấy danh sách tất cả làn (lanes) từ parking service
 * @param enabled - Enable/disable query
 * @returns UseQueryResult<LaneDevice[]>
 */
export const useLanes = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['parking-lanes'],
    queryFn: () => deviceServiceInstance.getAllLanes(),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes - làn không thay đổi thường xuyên
  })
}
