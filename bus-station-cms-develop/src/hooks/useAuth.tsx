import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as React from 'react'
import type { AuthResponse } from '@/lib/auth-service'
import { authService } from '@/lib/auth-service'
import { ParkingAuthService } from '@/lib/parking-service/services/auth.service'

interface AuthContextType {
  user: AuthResponse['user'] | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  isAuthenticated: boolean
  // Parking authentication state
  parkingAuth: {
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
    token: string | null
  }
  // Parking token refresh function
  refreshParkingToken: () => Promise<boolean>
}

// Query key for user data
const USER_QUERY_KEY = ['user']

export const useAuth = (): AuthContextType => {
  const queryClient = useQueryClient()

  // State quản lý parking authentication
  const [parkingAuthState, setParkingAuthState] = React.useState({
    isAuthenticated: false,
    isLoading: false,
    error: null as string | null,
    token: null as string | null,
  })

  // Query to get user data
  const { data: authenticate } = useQuery({
    queryKey: USER_QUERY_KEY,
    queryFn: () => {
      const storedUser = localStorage.getItem('user')
      const storedToken = localStorage.getItem('authToken')

      if (!storedUser || !storedToken) return null

      try {
        return { isAuthenticated: true, user: JSON.parse(storedUser) }
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('user')
        localStorage.removeItem('authToken')
        return null
      }
    },
    initialData: null,
  })

  // Hàm authenticate parking system
  const authenticateParkingSystem = React.useCallback(async () => {
    try {
      setParkingAuthState((prev) => ({ ...prev, isLoading: true, error: null }))

      const parkingAuthService = ParkingAuthService.getInstance()

      // Kiểm tra xem đã có token valid chưa
      if (parkingAuthService.isAuthenticated()) {
        const token = parkingAuthService.getCachedToken()
        setParkingAuthState({
          isAuthenticated: true,
          isLoading: false,
          error: null,
          token,
        })
        return
      }

      // Thực hiện OAuth authentication
      const authResponse = await parkingAuthService.authenticate()

      setParkingAuthState({
        isAuthenticated: true,
        isLoading: false,
        error: null,
        token: authResponse.access_token,
      })

      console.log('✅ Parking OAuth authentication thành công!')
    } catch (error: any) {
      console.error('❌ Parking OAuth authentication failed:', error.message)
      setParkingAuthState({
        isAuthenticated: false,
        isLoading: false,
        error: error.message || 'Lỗi đăng nhập hệ thống parking',
        token: null,
      })
    }
  }, [])

  // Hàm sync parking state với storage
  const syncParkingState = React.useCallback(() => {
    const parkingAuthService = ParkingAuthService.getInstance()
    const isAuthenticated = parkingAuthService.isAuthenticated()
    const token = parkingAuthService.getCachedToken()

    setParkingAuthState((prev) => ({
      ...prev,
      isAuthenticated,
      token,
      error: isAuthenticated ? null : prev.error,
    }))
  }, [])

  // Listen to parking auth related events
  React.useEffect(() => {
    const handleTokenRefreshed = (event: CustomEvent) => {
      console.log('🔄 Parking token refreshed, syncing state...')
      const { token } = event.detail
      setParkingAuthState((prev) => ({
        ...prev,
        isAuthenticated: true,
        token,
        error: null,
        isLoading: false,
      }))
    }

    const handleAuthFailed = (event: CustomEvent) => {
      console.log('❌ Parking auth failed, updating state...')
      const { error } = event.detail
      setParkingAuthState((prev) => ({
        ...prev,
        isAuthenticated: false,
        token: null,
        error,
        isLoading: false,
      }))
    }

    // Add event listeners
    window.addEventListener(
      'parking-token-refreshed',
      handleTokenRefreshed as EventListener,
    )
    window.addEventListener(
      'parking-auth-failed',
      handleAuthFailed as EventListener,
    )

    // Cleanup
    return () => {
      window.removeEventListener(
        'parking-token-refreshed',
        handleTokenRefreshed as EventListener,
      )
      window.removeEventListener(
        'parking-auth-failed',
        handleAuthFailed as EventListener,
      )
    }
  }, [])

  // Authenticate parking system khi web app authentication thành công
  // React.useEffect(() => {
  //   if (
  //     authenticate?.isAuthenticated &&
  //     !parkingAuthState.isAuthenticated &&
  //     !parkingAuthState.isLoading
  //   ) {
  //     authenticateParkingSystem()
  //   }
  // }, [
  //   authenticate?.isAuthenticated,
  //   parkingAuthState.isAuthenticated,
  //   parkingAuthState.isLoading,
  //   authenticateParkingSystem,
  // ])

  // Sync parking state khi component mount
  React.useEffect(() => {
    if (authenticate?.isAuthenticated) {
      syncParkingState()
    }
  }, [authenticate?.isAuthenticated, syncParkingState])

  // Auto-refresh parking token mechanism - Cải thiện logic
  // React.useEffect(() => {
  //   if (!parkingAuthState.isAuthenticated || !authenticate?.isAuthenticated)
  //     return

  //   // Set up interval để check và refresh parking token
  //   const checkAndRefreshToken = async () => {
  //     try {
  //       const parkingAuthService = ParkingAuthService.getInstance()

  //       // Nếu token sắp hết hạn, refresh nó
  //       if (!parkingAuthService.isAuthenticated()) {
  //         console.log('🔄 Parking token expired, refreshing...')
  //         await authenticateParkingSystem()
  //       }
  //     } catch (error) {
  //       console.error('❌ Auto-refresh parking token failed:', error)
  //       setParkingAuthState((prev) => ({
  //         ...prev,
  //         isAuthenticated: false,
  //         error: 'Token refresh failed',
  //       }))
  //     }
  //   }

  //   // Check mỗi 30 giây
  //   const interval = setInterval(checkAndRefreshToken, 30000)
  //   return () => clearInterval(interval)
  // }, [
  //   parkingAuthState.isAuthenticated,
  //   authenticate?.isAuthenticated,
  //   authenticateParkingSystem,
  // ])

  // Login mutation - tích hợp parking auth
  const { mutateAsync: loginMutation, isPending: isLoginLoading } = useMutation(
    {
      mutationFn: async ({
        email,
        password,
      }: {
        email: string
        password: string
      }) => {
        // 1. Đăng nhập web app
        const response = await authService.signIn({ email, password })
        localStorage.setItem('user', JSON.stringify(response.user))
        localStorage.setItem('authToken', response.accessToken)

        return response.user
      },
      onSuccess: (userData) => {
        queryClient.setQueryData(USER_QUERY_KEY, {
          isAuthenticated: true,
          user: userData,
        })
        // Parking authentication sẽ được trigger bởi useEffect ở trên
      },
    },
  )

  // Logout mutation - clear cả web app và parking tokens
  const { mutate: logoutMutation } = useMutation({
    // eslint-disable-next-line @typescript-eslint/require-await
    mutationFn: async () => {
      // Clear web app auth
      authService.signOut()
      localStorage.removeItem('user')
      localStorage.removeItem('authToken')

      // Clear parking auth
      const parkingAuthService = ParkingAuthService.getInstance()
      parkingAuthService.clearToken()

      return null
    },
    onSuccess: () => {
      queryClient.setQueryData(USER_QUERY_KEY, null)
      setParkingAuthState({
        isAuthenticated: false,
        isLoading: false,
        error: null,
        token: null,
      })
    },
  })

  // Hàm refresh parking token manually
  const refreshParkingToken = React.useCallback(async () => {
    try {
      setParkingAuthState((prev) => ({ ...prev, isLoading: true, error: null }))

      const parkingAuthService = ParkingAuthService.getInstance()
      const authResponse = await parkingAuthService.refreshToken()

      setParkingAuthState({
        isAuthenticated: true,
        isLoading: false,
        error: null,
        token: authResponse.access_token,
      })

      console.log('✅ Manual parking token refresh successful!')
      return true
    } catch (error: any) {
      console.error('❌ Manual parking token refresh failed:', error.message)
      setParkingAuthState({
        isAuthenticated: false,
        isLoading: false,
        error: error.message || 'Lỗi refresh token parking',
        token: null,
      })
      return false
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      await loginMutation({ email, password })
      await authenticateParkingSystem()
      return true
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const logout = () => {
    logoutMutation()
  }

  return {
    user: authenticate?.user || null,
    isAuthenticated: authenticate?.isAuthenticated ?? false,
    login,
    logout,
    isLoading: isLoginLoading,
    parkingAuth: parkingAuthState,
    refreshParkingToken, // Thêm function refresh token
  }
}

/**
 * Custom hook để dễ dàng truy cập parking authentication state
 * @returns Parking authentication state và methods
 */
export interface ParkingAuthContextType {
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  token: string | null
  refreshToken: () => Promise<void>
}

export const useParkingAuth = (): ParkingAuthContextType => {
  const { parkingAuth } = useAuth()

  // Hàm refresh token thủ công với state update
  const refreshToken = React.useCallback(async () => {
    try {
      const parkingAuthService = ParkingAuthService.getInstance()
      await parkingAuthService.refreshToken()

      // Dispatch event để notify state update
      window.dispatchEvent(
        new CustomEvent('parking-token-refreshed', {
          detail: {
            token: parkingAuthService.getCachedToken(),
            timestamp: Date.now(),
          },
        }),
      )

      console.log('✅ Manual parking token refresh successful')
    } catch (error) {
      console.error('❌ Manual token refresh failed:', error)

      // Dispatch event để notify lỗi
      window.dispatchEvent(
        new CustomEvent('parking-auth-failed', {
          detail: {
            error:
              error instanceof Error ? error.message : 'Manual refresh failed',
            timestamp: Date.now(),
          },
        }),
      )

      throw error
    }
  }, [])

  return {
    isAuthenticated: parkingAuth.isAuthenticated,
    isLoading: parkingAuth.isLoading,
    error: parkingAuth.error,
    token: parkingAuth.token,
    refreshToken,
  }
}
