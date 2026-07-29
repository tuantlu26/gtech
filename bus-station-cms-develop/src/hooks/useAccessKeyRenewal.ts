import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AccessKeyPatchRequest } from '@/lib/parking-service/types'
import { accessKeyService } from '@/lib/parking-service/services/access-key.service'

export interface RenewalRequest {
  vehicleId: string
  newExpiryDate: Date
  amount: number
}

/**
 * Hook xử lý gia hạn lại phương tiện sử dụng access key API
 */
export const useAccessKeyRenewal = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (renewalData: RenewalRequest) => {
      // Tạo patch request theo format API
      const patchRequest: AccessKeyPatchRequest = {
        ids: [renewalData.vehicleId],
        jsonPatchDocument: [
          {
            op: 'replace',
            path: 'expiredUtc',
            value: {
              expiredUtc: renewalData.newExpiryDate.toISOString(),
              amount: renewalData.amount,
              override: true,
            },
          },
        ],
      }

      // Gọi API patch access keys
      await accessKeyService.patchAccessKeys(patchRequest)

      return patchRequest
    },
    onSuccess: () => {
      // Invalidate queries liên quan để refresh data
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['access-keys'] })
      queryClient.invalidateQueries({ queryKey: ['revenue-summary'] })
    },
    onError: (error: any) => {
      console.error('Access key renewal failed:', error)
      throw error
    },
  })
}
