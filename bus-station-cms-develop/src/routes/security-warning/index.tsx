import { createFileRoute } from '@tanstack/react-router'
import SecurityWarning from '@/components/security-warning/SecurityWarning'

export const Route = createFileRoute('/security-warning/')({
  component: SecurityWarning,
})
