// Định nghĩa các type cho authentication trong hệ thống parking
export interface AuthRequest {
  client_id: string
  client_secret: string
  grant_type: 'client_credentials'
}

export interface RefreshTokenRequest {
  client_id: string
  grant_type: 'refresh_token'
  refresh_token: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token?: string // Thêm refresh token field
}

export interface AuthError {
  error: string
  error_description?: string
}
