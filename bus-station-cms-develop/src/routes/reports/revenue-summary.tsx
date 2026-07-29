import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'
import RevenueSummaryPage from '@/components/reports/revenue-summary/RevenueSummaryPage'

export const Route = createFileRoute('/reports/revenue-summary')({
  beforeLoad: requireAuth,
  component: RevenueSummaryPage,
})
