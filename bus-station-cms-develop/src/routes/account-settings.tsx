import { createFileRoute } from '@tanstack/react-router'
import AccountSettings from '@/components/employees/AccountSettings'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/account-settings')({
  beforeLoad: requireAuth,
  component: AccountSettings,
})
