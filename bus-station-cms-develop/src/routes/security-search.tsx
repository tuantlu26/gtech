import { createFileRoute } from '@tanstack/react-router'
import SecuritySearch from '@/components/security-search/SecuritySearch'

export const Route = createFileRoute('/security-search')({
  component: SecuritySearch,
})
