import { createFileRoute } from '@tanstack/react-router'
import { VoucherManagement } from '@/components/vouchers/VoucherManagement'

export const Route = createFileRoute('/identity-management/vouchers')({
  component: VoucherManagement,
})