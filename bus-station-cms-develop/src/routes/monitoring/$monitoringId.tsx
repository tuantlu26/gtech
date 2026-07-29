import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'
import { useState } from 'react'
import MonitoringLiveViewPage from '@/components/monitoring/MonitoringLiveViewPage'
import MonitoringZoneSetupPage from '@/components/monitoring/MonitoringZoneSetupPage'

export const Route = createFileRoute('/monitoring/$monitoringId')({
  beforeLoad: requireAuth,
  component: MonitoringTabsPage,
})

function MonitoringTabsPage() {
  const [tab, setTab] = useState<'live' | 'zone'>('live')
  return (
    <div className="h-full overflow-y-auto w-full">
      <div className="flex gap-2 p-4">
        <button
          className={`px-4 py-2 rounded-t font-semibold border-b-2 ${tab === 'live' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}
          onClick={() => setTab('live')}
        >
          Xem trực tiếp
        </button>
        <button
          className={`px-4 py-2 rounded-t font-semibold border-b-2 ${tab === 'zone' ? 'border-primary text-primary' : 'border-transparent text-gray-500'}`}
          onClick={() => setTab('zone')}
        >
          Thiết lập vùng giám sát
        </button>
      </div>
      <div className="h-full w-full">
        {tab === 'live' ? (
          <MonitoringLiveViewPage />
        ) : (
          <MonitoringZoneSetupPage />
        )}
      </div>
    </div>
  )
}
