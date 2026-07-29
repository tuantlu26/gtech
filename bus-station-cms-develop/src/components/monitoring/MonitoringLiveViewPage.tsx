import React from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { CAMERAS } from './cameras.mock'
import type { Camera } from './cameras.mock'
import { ArrowLeft } from 'lucide-react'

const EVENTS = [
  {
    id: 1,
    type: 'danger',
    icon: '⛔',
    text: 'Có dấu hiệu vi phạm',
    time: '10:25:23 AM, 28/02/2025',
  },
  {
    id: 2,
    type: 'warning',
    icon: '⚠️',
    text: 'Nghi ngờ vi phạm',
    time: '10:24:24 AM, 28/02/2025',
  },
  {
    id: 3,
    type: 'success',
    icon: 'ℹ️',
    text: 'Nhận diện biển số',
    time: '10:23:12 AM, 28/02/2025',
  },
  {
    id: 4,
    type: 'danger',
    icon: '🔔',
    text: 'Nhận diện vi phạm - Danh sách đen',
    time: '10:23:10 AM, 28/02/2025',
  },
  {
    id: 5,
    type: 'danger',
    icon: '⛔',
    text: 'Đỗ xe không đúng làn đường',
    time: '10:23:09 AM, 28/02/2025',
  },
  {
    id: 6,
    type: 'success',
    icon: 'ℹ️',
    text: 'Nhận diện biển số',
    time: '10:22:57 AM, 28/02/2025',
  },
  {
    id: 7,
    type: 'warning',
    icon: '⚠️',
    text: 'Nghi ngờ vi phạm',
    time: '10:22:30 AM, 28/02/2025',
  },
  {
    id: 8,
    type: 'danger',
    icon: '⛔',
    text: 'Đỗ xe không đúng làn đường',
    time: '10:21:12 AM, 28/02/2025',
  },
  {
    id: 9,
    type: 'warning',
    icon: '⚠️',
    text: 'Nghi ngờ vi phạm',
    time: '10:21:03 AM, 28/02/2025',
  },
]

const eventTypeColor = {
  danger: 'border-red-400 bg-red-50',
  warning: 'border-yellow-400 bg-yellow-50',
  success: 'border-green-400 bg-green-50',
}

const MonitoringLiveViewPage: React.FC = () => {
  const { monitoringId } = useParams({ from: '/monitoring/$monitoringId' })
  const camera: Camera | undefined = CAMERAS.find(
    (c) => String(c.id) === monitoringId,
  )
  const navigate = useNavigate()
  if (!camera) {
    return (
      <div className="p-8 text-center text-red-500">Không tìm thấy camera</div>
    )
  }
  return (
    <div className="h-full overflow-y-auto">
      <div className="flex items-center gap-2 px-4 text-lg font-semibold mb-2">
        <button
          type="button"
          className="p-1 rounded hover:bg-gray-100 transition"
          onClick={() => navigate({ to: '/monitoring' })}
          aria-label="Quay lại"
        >
          <ArrowLeft size={20} />
        </button>
        <span>{camera.name}</span>
        <span className="ml-4 flex items-center gap-1 text-sm font-normal">
          <span className="inline-block w-3 h-3 rounded-full border border-black mr-1" />
          Điểm An Ninh
        </span>
      </div>
      <div className="flex flex-row gap-8 p-4 w-full">
        <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
          <img
            src={camera.image}
            alt={camera.name}
            className="w-full h-full object-cover"
          />
          {/* Demo overlay polygon: */}
          <svg
            className="absolute left-0 top-0 w-full h-full pointer-events-none"
            viewBox="0 0 1280 720"
          >
            <polygon
              points="50,600 300,400 400,400 200,700"
              fill="#f87171"
              fillOpacity="0.4"
              stroke="#ef4444"
              strokeWidth="2"
            />
            <polygon
              points="400,700 1200,700 1200,600 600,600"
              fill="#fde68a"
              fillOpacity="0.4"
              stroke="#f59e42"
              strokeWidth="2"
            />
          </svg>
        </div>
        {/* Danh sách sự kiện phát hiện */}
        <div className="w-[340px] bg-white border rounded-lg p-4 flex flex-col gap-2">
          <div className="font-semibold text-base mb-2">
            Danh sách sự kiện phát hiện:
          </div>
          {EVENTS.map((ev) => (
            <div
              key={ev.id}
              className={`flex items-center gap-2 border-l-4 rounded px-2 py-2 mb-1 ${eventTypeColor[ev.type as keyof typeof eventTypeColor]}`}
            >
              <span className="text-xl">{ev.icon}</span>
              <div className="flex-1">
                <div className="font-medium text-sm">{ev.text}</div>
                <div className="text-xs text-muted-foreground">{ev.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MonitoringLiveViewPage
