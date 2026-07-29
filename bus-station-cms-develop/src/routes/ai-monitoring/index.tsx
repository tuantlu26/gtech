import { createFileRoute } from '@tanstack/react-router'
import AiMonitoringPage from '@/components/ai-monitoring/AiMonitoringPage'

export const Route = createFileRoute('/ai-monitoring/')({
  component: AiMonitoringPage,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      cameraId: search.cameraId as string | undefined,
    }
  },
})
