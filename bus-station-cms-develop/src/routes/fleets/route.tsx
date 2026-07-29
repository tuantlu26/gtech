import { createFileRoute } from '@tanstack/react-router'
import { ProtectedLayout } from '../../components/ProtectedLayout'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/fleets')({
  beforeLoad: requireAuth,
  component: FleetLayout,
})

function FleetLayout() {
  return <ProtectedLayout />
}
