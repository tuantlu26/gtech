import React from 'react'
import { Search } from 'lucide-react'
import { Input } from '../ui/input'
import { Cctv } from 'lucide-react'

const DetectionList: React.FC<{ DETECTIONS: any[] }> = ({ DETECTIONS }) => {
  // State cho phân trang
  const total = DETECTIONS.length
  const fontStyle = { fontFamily: "'Mulish', sans-serif", fontSize: '14px' }
  return (
    <div className="w-[370px] min-w-[320px] max-w-[400px] bg-white border rounded-lg h-full flex flex-col py-3 overflow-y-auto shadow-lg">
      <div className="flex items-center gap-2 px-3 mb-5">
        <span className="font-extrabold text-xl">Phát hiện</span>
        <span className="bg-[#FF8A00] text-white text-xs font-bold rounded-full px-2 py-0.5 ml-1">
          {total}
        </span>
      </div>
      <div className="px-3 py-2 border-y mb-2">
        <div className="relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Search className="h-6 w-6 text-[#747474]" />
          </div>
          <Input
            placeholder="Tìm kiếm"
            className="pl-10 pr-3 py-3 h-10 bg-white border border-[#d7d7d7] rounded-xl text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
            style={fontStyle}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 flex-1 px-3 overflow-y-auto">
        {DETECTIONS.map((item) => (
          <div
            key={item.id}
            className="flex gap-4 border border-[#EDEDED] bg-[#F8F8F8] rounded p-2 items-center hover:shadow-md transition"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-19 h-19 rounded object-cover border border-[#E5E7EB]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 text-xs font-bold text-[#181818] mb-0.5">
                <Cctv />
                <span className="inline-block">{item.camera}</span>
              </div>
              <div className="font-bold text-base truncate">{item.name}</div>
              <div className="flex items-center gap-2 mt-1">
                {item.color && (
                  <span className="border rounded px-2 text-xs font-semibold text-gray-700 bg-gray-50">
                    {item.color}
                  </span>
                )}
                <span
                  className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold ${item.label === 'Tụ tập' ? 'bg-[#FFE2E2] text-[#FF3B30]' : 'bg-[#FFF3E0] text-[#FF8A00]'}`}
                >
                  <span>{item.icon}</span> {item.label}
                </span>
              </div>
              <div className="text-xs text-[#181818] mt-1 font-normal">
                {item.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DetectionList
