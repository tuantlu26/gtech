import { BaseParkingService } from './parking-service'
import type {
  ClientsResponse,
  UsersResponse,
  UsersSearchRequest,
} from '@/types/creators.types'

export class CreatorsService extends BaseParkingService {
  constructor() {
    super()
  }

  // Lấy danh sách users
  async getUsers(data: UsersSearchRequest): Promise<UsersResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/users/search`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error))
    }

    return response.json()
  }

  // Lấy danh sách clients
  async getClients(): Promise<ClientsResponse> {
    const response = await this.makeAuthenticatedRequest(
      `${this.baseUrl}/clients/search`,
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(this.handleApiError(error))
    }

    return response.json()
  }
}

// Tạo instance duy nhất
export const creatorsService = new CreatorsService()
