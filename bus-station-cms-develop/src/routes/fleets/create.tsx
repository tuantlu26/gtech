import { createFileRoute } from '@tanstack/react-router'
import { CreateFleet } from '@/components/fleet/CreateFleet'
import { requireFleetAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/fleets/create')({
  beforeLoad: requireFleetAuth,
  component: CreateFleet,
})
