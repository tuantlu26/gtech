import { createFileRoute } from '@tanstack/react-router'
import { CustomersPage } from '@/components/customers/CustomersPage'

export const Route = createFileRoute('/identity-management/customers')({
  component: CustomersPage,
})
