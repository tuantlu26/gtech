import { createFileRoute } from '@tanstack/react-router'
import { BusScheduleManagement } from '@/components/bus-schedules/BusScheduleManagement'
import { requireAuth } from '@/lib/auth-guards'

// Interface cho search params
interface BusSchedulesSearch {
  busId?: string
}

// Route cho trang quản lý lịch trình xe buýt
export const Route = createFileRoute('/bus-schedules')({
  beforeLoad: requireAuth,
  component: BusSchedulesPage,
  validateSearch: (search: Record<string, unknown>): BusSchedulesSearch => {
    return {
      busId: search.busId as string | undefined,
    }
  },
})

function BusSchedulesPage() {
  const { busId } = Route.useSearch()

  return (
    <div className="h-full flex flex-col px-4 py-6">
      <BusScheduleManagement busId={busId} />
    </div>
  )
}
