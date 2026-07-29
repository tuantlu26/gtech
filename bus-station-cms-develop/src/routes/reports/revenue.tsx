import { createFileRoute } from '@tanstack/react-router'
import { RevenueReportPage } from '@/components/reports/RevenueReportPage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/reports/revenue')({
  beforeLoad: requireAuth,
  component: RevenueReportPage,
})
