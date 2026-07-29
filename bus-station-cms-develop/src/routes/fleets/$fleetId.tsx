import { createFileRoute } from '@tanstack/react-router'
import { FleetDetail } from '@/components/fleet/FleetDetail'
import { requireFleetAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/fleets/$fleetId')({
  beforeLoad: requireFleetAuth,
  component: FleetDetail,
})
