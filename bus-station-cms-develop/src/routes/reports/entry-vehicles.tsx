import { createFileRoute } from '@tanstack/react-router'
import { EntryVehiclesPage } from '@/components/reports/EntryVehiclesPage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/reports/entry-vehicles')({
  beforeLoad: requireAuth,
  component: EntryVehiclesPage,
})
