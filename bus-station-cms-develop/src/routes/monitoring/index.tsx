import { createFileRoute } from '@tanstack/react-router'
import MonitoringPage from '@/components/monitoring/MonitoringPage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/monitoring/')({
  beforeLoad: requireAuth,
  component: MonitoringPage,
})
