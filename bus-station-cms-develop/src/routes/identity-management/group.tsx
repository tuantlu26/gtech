import { createFileRoute } from '@tanstack/react-router'
import IdentityGroupsPage from '@/components/identity-groups/IdentityGroupsPage'

export const Route = createFileRoute('/identity-management/group')({
  component: IdentityGroupsPage,
})
