/**
 * Camera Socket Service
 * Quản lý kết nối WebSocket cho camera streaming
 * Tương thích với API hiện tại
 */
import { authService } from './auth-service'
import type {
  RecordingResponse,
  StartRecordingDto,
} from '@/types/camera-device.types'

interface CameraSocketConfig {
  baseUrl: string
  reconnectAttempts?: number
  reconnectDelay?: number
}

interface CameraStreamData {
  cameraId: string
  imageData: string // base64 image data
  timestamp: number
}

export class CameraSocketService {
  private static instance: CameraSocketService | undefined
  private config: CameraSocketConfig
  private websocket: WebSocket | null = null
  private wsConnected = false
  private reconnectAttempts = 0
  private subscribedCameras: Set<string> = new Set()
  private streamCallbacks: Map<string, (data: CameraStreamData) => void> =
    new Map()
  private errorCallbacks: Map<string, (error: string) => void> = new Map()
  private connectionStates: Map<
    string,
    'connecting' | 'connected' | 'disconnected' | 'error'
  > = new Map()

  private constructor(config: CameraSocketConfig) {
    this.config = {
      reconnectAttempts: 3, // Giới hạn tối đa 3 lần reconnect
      reconnectDelay: 1000,
      ...config,
    }
    this.connectWebSocket()
  }

  public static getInstance(config?: CameraSocketConfig): CameraSocketService {
    if (!this.instance) {
      if (!config) {
        throw new Error(
          'CameraSocketService config is required for first initialization',
        )
      }
      this.instance = new CameraSocketService(config)
    }
    return this.instance
  }

  /**
   * Kiểm tra xem có đang ở monitoring page không
   */
  private isOnMonitoringPage(): boolean {
    const path = window.location.pathname
    return path.includes('/monitoring') || path.includes('/ai-monitoring')
  }

  /**
   * Kết nối WebSocket (sử dụng WebSocket native, không phải Socket.IO)
   */
  private connectWebSocket(): void {
    // Sử dụng URL từ config thay vì window.location
    const baseUrl = this.config.baseUrl
    console.log('baseUrl', baseUrl)
    const wsProtocol = baseUrl.startsWith('https:') ? 'wss:' : 'ws:'
    const host = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    const wsUrl = `${wsProtocol}//${host}`

    try {
      this.websocket = new WebSocket(wsUrl)

      this.websocket.onopen = () => {
        console.log('WebSocket connected')
        this.wsConnected = true
        this.reconnectAttempts = 0

        // Resubscribe to cameras after reconnection
        this.subscribedCameras.forEach((cameraId) => {
          this.resubscribeToCamera(cameraId)
        })
      }

      this.websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleWebSocketMessage(data)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      this.websocket.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        this.wsConnected = false

        // Update all camera states to disconnected
        this.subscribedCameras.forEach((cameraId) => {
          this.connectionStates.set(cameraId, 'disconnected')
        })

        // Chỉ reconnect nếu đang ở monitoring page và chưa vượt quá 3 lần
        if (
          !event.wasClean &&
          this.reconnectAttempts < (this.config.reconnectAttempts || 3) &&
          this.isOnMonitoringPage()
        ) {
          console.log(
            `Attempting to reconnect (${this.reconnectAttempts + 1}/${this.config.reconnectAttempts || 3}) because still on monitoring page`,
          )
          this.attemptReconnect()
        } else if (!this.isOnMonitoringPage()) {
          console.log('Not on monitoring page, skipping reconnect')
        } else if (
          this.reconnectAttempts >= (this.config.reconnectAttempts || 3)
        ) {
          console.log('Max reconnect attempts reached, giving up')
        }
      }

      this.websocket.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.subscribedCameras.forEach((cameraId) => {
          this.connectionStates.set(cameraId, 'error')
          const errorCallback = this.errorCallbacks.get(cameraId)
          if (errorCallback) {
            errorCallback('WebSocket connection error')
          }
        })
      }
    } catch (error) {
      console.error('Error creating WebSocket connection:', error)
    }
  }

  /**
   * Thử kết nối lại WebSocket
   */
  public attemptReconnect(): void {
    this.reconnectAttempts++
    const delay =
      (this.config.reconnectDelay || 1000) *
      Math.pow(2, this.reconnectAttempts - 1)

    console.log(
      `Reconnect attempt ${this.reconnectAttempts}/${this.config.reconnectAttempts || 3} in ${delay}ms`,
    )

    setTimeout(() => {
      if (
        !this.wsConnected &&
        this.reconnectAttempts <= (this.config.reconnectAttempts || 3)
      ) {
        console.log(`Executing reconnection attempt ${this.reconnectAttempts}`)
        this.connectWebSocket()
      }
    }, delay)
  }

  /**
   * Resubscribe to camera after reconnection
   */
  private resubscribeToCamera(cameraId: string): void {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(
        JSON.stringify({
          type: 'subscribe',
          cameraId: cameraId,
        }),
      )
      this.connectionStates.set(cameraId, 'connected')
    }
  }

  /**
   * Xử lý tin nhắn từ WebSocket
   */
  private handleWebSocketMessage(data: any): void {
    switch (data.type) {
      case 'frame':
        this.handleFrameData(data.cameraId, data.data)
        break
      case 'status':
        this.handleStatusUpdate(data.cameraId, data.status, data.error)
        break
      case 'cameras':
        // Handle camera list updates if needed
        break
      default:
        console.log('Unknown message type:', data.type)
    }
  }

  /**
   * Xử lý dữ liệu frame từ WebSocket
   */
  private handleFrameData(
    cameraId: string,
    frameData: { mimeType: string; data: string },
  ): void {
    const callback = this.streamCallbacks.get(cameraId)
    if (callback) {
      callback({
        cameraId,
        imageData: frameData.data, // base64 data
        timestamp: Date.now(),
      })
    }
  }

  /**
   * Xử lý cập nhật trạng thái camera
   */
  private handleStatusUpdate(
    cameraId: string,
    status: string,
    error?: string,
  ): void {
    let connectionState: 'connecting' | 'connected' | 'disconnected' | 'error'

    switch (status) {
      case 'online':
        connectionState = 'connected'
        break
      case 'offline':
        connectionState = 'disconnected'
        break
      case 'error':
        connectionState = 'error'
        break
      default:
        connectionState = 'disconnected'
    }

    this.connectionStates.set(cameraId, connectionState)

    if (error) {
      const errorCallback = this.errorCallbacks.get(cameraId)
      if (errorCallback) {
        errorCallback(error)
      }
    }
  }

  /**
   * Bắt đầu stream cho camera (sử dụng API hiện tại)
   */
  public async startStream(
    cameraId: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const token = authService.getToken()
      const apiUrl = `${this.config.baseUrl}/api/cameras/${cameraId}/start`
        .replace(/\/+/g, '/')
        .replace(':/', '://')
      console.log('Starting stream with URL:', apiUrl)
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        )
      }

      const result = await response.json()
      console.log('Stream started:', result)

      return {
        success: true,
        message: 'Stream started successfully',
      }
    } catch (error) {
      console.error('Error starting stream:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Bắt đầu record camera
   */
  public async startRecording(
    cameraId: string,
    options: StartRecordingDto,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const token = authService.getToken()
      const apiUrl =
        `${this.config.baseUrl}/api/cameras/${cameraId}/record/start`
          .replace(/\/+/g, '/')
          .replace(':/', '://')

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        )
      }

      return {
        success: true,
        message: 'Recording started successfully',
      }
    } catch (error) {
      console.error('Error starting recording:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Dừng record camera
   */
  public async stopRecording(
    cameraId: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const token = authService.getToken()
      const apiUrl =
        `${this.config.baseUrl}/api/cameras/${cameraId}/record/stop`
          .replace(/\/+/g, '/')
          .replace(':/', '://')

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        )
      }

      return {
        success: true,
        message: 'Recording stopped successfully',
      }
    } catch (error) {
      console.error('Error stopping recording:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Lấy danh sách recording
   */
  public async getRecordings(
    params: { page?: number; limit?: number } = {},
  ): Promise<RecordingResponse> {
    try {
      const token = authService.getToken()
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())

      const apiUrl =
        `${this.config.baseUrl}/api/recordings${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
          .replace(/\/+/g, '/')
          .replace(':/', '://')

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        )
      }

      return await response.json()
    } catch (error) {
      console.error('Error getting recordings:', error)
      throw error
    }
  }

  /**
   * Subscribe to camera để nhận frame data
   */
  public subscribeToCamera(
    cameraId: string,
    onStreamData: (data: CameraStreamData) => void,
    onError: (error: string) => void,
  ): void {
    // Lưu callbacks
    this.streamCallbacks.set(cameraId, onStreamData)
    this.errorCallbacks.set(cameraId, onError)
    this.connectionStates.set(cameraId, 'connecting')

    // Subscribe qua WebSocket
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(
        JSON.stringify({
          type: 'subscribe',
          cameraId: cameraId,
        }),
      )
      this.subscribedCameras.add(cameraId)
      this.connectionStates.set(cameraId, 'connected')
    } else {
      onError('WebSocket not connected')
    }
  }

  /**
   * Unsubscribe from camera
   */
  public unsubscribeFromCamera(cameraId: string): void {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(
        JSON.stringify({
          type: 'unsubscribe',
          cameraId: cameraId,
        }),
      )
    }
    this.stopStream(cameraId)

    this.subscribedCameras.delete(cameraId)
    this.streamCallbacks.delete(cameraId)
    this.errorCallbacks.delete(cameraId)
    this.connectionStates.set(cameraId, 'disconnected')
  }

  /**
   * Dừng stream cho camera
   */
  public async stopStream(cameraId: string): Promise<void> {
    try {
      const token = authService.getToken()
      const apiUrl = `${this.config.baseUrl}/api/cameras/${cameraId}/stop`
        .replace(/\/+/g, '/')
        .replace(':/', '://')
      console.log('Stopping stream with URL:', apiUrl)
      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        )
      }
    } catch (error) {
      console.error('Error stopping stream:', error)
    }

    this.unsubscribeFromCamera(cameraId)
  }

  /**
   * Lấy trạng thái kết nối của camera
   */
  public getConnectionState(
    cameraId: string,
  ): 'connecting' | 'connected' | 'disconnected' | 'error' {
    return this.connectionStates.get(cameraId) || 'disconnected'
  }

  /**
   * Kiểm tra xem camera có đang kết nối không
   */
  public isCameraConnected(cameraId: string): boolean {
    return this.getConnectionState(cameraId) === 'connected'
  }

  /**
   * Kiểm tra xem camera có đang được subscribe không
   */
  public isCameraSubscribed(cameraId: string): boolean {
    return this.subscribedCameras.has(cameraId)
  }

  /**
   * Kiểm tra xem camera có callback đang hoạt động không
   */
  public hasActiveCallback(cameraId: string): boolean {
    return this.streamCallbacks.has(cameraId)
  }

  /**
   * Resubscribe callback mà không cần reconnect
   */
  public resubscribeCallback(
    cameraId: string,
    onStreamData: (data: CameraStreamData) => void,
    onError: (error: string) => void,
  ): boolean {
    // Chỉ resubscribe nếu camera đã connected và được subscribe
    if (this.isCameraConnected(cameraId) && this.isCameraSubscribed(cameraId)) {
      this.streamCallbacks.set(cameraId, onStreamData)
      this.errorCallbacks.set(cameraId, onError)
      return true
    }
    return false
  }

  /**
   * Chỉ remove callback khi component unmount, không unsubscribe
   */
  public removeCallback(cameraId: string): void {
    this.streamCallbacks.delete(cameraId)
    this.errorCallbacks.delete(cameraId)
    // Không xóa khỏi subscribedCameras và không set state thành disconnected
    // Vì stream vẫn đang hoạt động
  }

  /**
   * Cleanup tất cả kết nối
   */
  public cleanup(): void {
    this.subscribedCameras.forEach((cameraId) => {
      this.unsubscribeFromCamera(cameraId)
    })

    if (this.websocket) {
      this.websocket.close()
      this.websocket = null
    }

    this.subscribedCameras.clear()
    this.streamCallbacks.clear()
    this.errorCallbacks.clear()
    this.connectionStates.clear()
  }

  /**
   * Lấy base URL của service
   */
  public getBaseUrl(): string {
    return this.config.baseUrl
  }

  /**
   * Lấy token từ auth service
   */
  public getToken(): string {
    const token = authService.getToken()
    if (!token) {
      throw new Error('No auth token available')
    }
    return token
  }
}

// Export default instance với config giới hạn 3 lần reconnect
export const cameraSocketService = CameraSocketService.getInstance({
  baseUrl: 'https://iparking-proxy-tang-2.ngrok.app/',
  reconnectAttempts: 3,
  reconnectDelay: 1000,
})
