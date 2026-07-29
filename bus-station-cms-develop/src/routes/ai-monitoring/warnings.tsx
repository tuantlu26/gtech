import { createFileRoute } from '@tanstack/react-router'
import WarningListPage from '@/components/ai-monitoring/WarningListPage'

export const Route = createFileRoute('/ai-monitoring/warnings')({
  component: WarningListPage,
})
