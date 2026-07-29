import { createFileRoute } from '@tanstack/react-router'
import VoucherReportPage from '@/components/reports/VoucherReportPage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/reports/voucher-report')({
  beforeLoad: requireAuth,
  component: VoucherReportPage,
})
