import React from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { CAMERAS } from './cameras.mock'
import type { Camera } from './cameras.mock'
import { ArrowLeft } from 'lucide-react'
import ZoneSetupPanel from './ZoneSetupPanel'

const MonitoringZoneSetupPage: React.FC = () => {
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
    <div className="h-full">
      <div className="flex items-center gap-2 mb-2 px-4 text-lg font-semibold">
        <button
          type="button"
          className="p-1 rounded hover:bg-gray-100 transition"
          onClick={() => navigate({ to: '/monitoring' })}
          aria-label="Quay lại"
        >
          <ArrowLeft size={20} />
        </button>
        <span>{camera.name}</span>
      </div>
      <div className="flex flex-row gap-8 p-4 w-full">
        <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
          <img
            src={camera.image}
            alt={camera.name}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Thiết lập vùng giám sát */}
        <div className="w-[340px] bg-white border rounded-lg ">
          <ZoneSetupPanel camera={camera} />
        </div>
      </div>
    </div>
  )
}

export default MonitoringZoneSetupPage
