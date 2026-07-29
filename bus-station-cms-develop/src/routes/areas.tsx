import { createFileRoute } from '@tanstack/react-router'
import AreaManagementPage from '@/components/areas/AreaManagementPage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/areas')({
  beforeLoad: requireAuth,
  component: AreaManagementPage,
})
