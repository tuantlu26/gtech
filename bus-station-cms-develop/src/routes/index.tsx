import { createFileRoute, redirect } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    // Check if user is authenticated
    requireAuth()

    // If authenticated, redirect to fleets
    throw redirect({
      to: '/fleets',
    })
  },
})
