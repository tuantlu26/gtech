import { createFileRoute } from '@tanstack/react-router'
import IdentityPage from '@/components/identity-classifications/IdentityPage'

export const Route = createFileRoute('/identity-management/identity')({
  component: IdentityPage,
})
