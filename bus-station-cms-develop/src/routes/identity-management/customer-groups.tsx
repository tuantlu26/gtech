import { createFileRoute } from '@tanstack/react-router'
import { CustomerGroupsPage } from '@/components/customer-groups/CustomerGroupsPage'

export const Route = createFileRoute('/identity-management/customer-groups')({
  component: CustomerGroupsPage,
})
