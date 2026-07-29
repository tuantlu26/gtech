import { createFileRoute } from '@tanstack/react-router'
import { FleetManagement } from '@/components/fleet/FleetManagement'
import { requireFleetAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/fleets/')({
  beforeLoad: requireFleetAuth,
  component: FleetManagement,
})
