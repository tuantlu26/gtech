import { redirect } from '@tanstack/react-router'

/**
 * Guard function để check authentication state
 * Redirect đến login nếu user chưa authenticated
 */
export const requireAuth = () => {
  const user = localStorage.getItem('user')
  const token = localStorage.getItem('authToken')

  if (!user || !token) {
    throw redirect({
      to: '/login',
    })
  }
}

/**
 * Guard function để check nếu user đã authenticated
 * Redirect đến fleet page nếu đã login (dành cho login page)
 */
export const redirectIfAuthenticated = () => {
  const user = localStorage.getItem('user')
  const token = localStorage.getItem('authToken')

  if (user && token) {
    throw redirect({
      to: '/fleets',
    })
  }
}

/**
 * Guard function đặc biệt cho fleet routes
 * Check cả user và fleet_user keys
 */
export const requireFleetAuth = () => {
  const user = localStorage.getItem('user')
  const token = localStorage.getItem('authToken')

  if (!user || !token) {
    throw redirect({
      to: '/login',
    })
  }
}
