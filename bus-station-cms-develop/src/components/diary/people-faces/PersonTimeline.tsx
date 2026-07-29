import React from 'react'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { CameraIcon, CircleBlueIcon } from '@/components/ui/icons'

const fakeTimeline = [
  {
    id: 1,
    time: '12:30:32 14/04/2025',
    camera: 'Camera #3 - Cổng 2',
    arrive: '13:14s',
    stop: '00:16s',
  },
  {
    id: 2,
    time: '12:05:24 14/04/2025',
    camera: 'Camera #11 - Cổng 4',
    arrive: '13:14s',
    stop: '00:16s',
  },
  {
    id: 3,
    time: '11:40:00 14/04/2025',
    camera: 'Camera #1 - Cổng 1',
    arrive: '13:14s',
    stop: '00:16s',
  },
]

const PersonTimeline: React.FC = () => {
  const [fromValue, setFromValue] = React.useState<string | undefined>(
    undefined,
  )
  const [toValue, setToValue] = React.useState<string | undefined>(undefined)
  const handleFromChange = (date: string | undefined) => {
    setFromValue(date)
  }
  const handleToChange = (date: string | undefined) => {
    setToValue(date)
  }
  const handleSubmit = (fromDate?: string, toDate?: string) => {
    setFromValue(fromDate)
    setToValue(toDate)
  }
  return (
    <div className="flex flex-col items-center border border-[#EDEDED] w-full mx-auto bg-white rounded-2xl p-4">
      {/* Avatar */}
      <img
        src="/doi-tuong1.png"
        alt="avatar"
        className="w-36 h-36 rounded-xl object-cover mb-3 border border-[#E4E4E7]"
      />
      {/* Filter thời gian */}
      <div className="w-full mb-4">
        <div className="grid grid-cols-2 mb-1">
          <p className="text-sm grid-cols-1 text-[#181818] font-bold">
            Từ ngày
          </p>
          <p className="text-sm grid-cols-1 text-[#181818] font-bold">
            Đến ngày
          </p>
        </div>
        <DateRangePicker
          fromValue={fromValue}
          toValue={toValue}
          onFromChange={handleFromChange}
          onToChange={handleToChange}
          onSubmit={handleSubmit}
          fromPlaceholder="Từ ngày"
          toPlaceholder="Đến ngày"
        />
      </div>
      {/* Timeline */}
      <div className="w-full flex flex-col relative overflow-y-auto h-2/3">
        {fakeTimeline.map((item, idx) => (
          <div key={item.id} className="flex items-start gap-3 relative">
            {/* Chấm tròn xanh và đường kẻ dọc nét đứt */}
            <div className="flex flex-col gap-1 items-center">
              <CircleBlueIcon />
              {idx < fakeTimeline.length - 1 && (
                <div className="w-0.5 h-21 border-r-2 border-dashed border-[#E4E4E7] mt-[-2px]" />
              )}
            </div>
            {/* Box nội dung */}
            <div className="flex-1 bg-white">
              <div className="text-[#181818] text-sm font-bold mb-2">
                {item.time}
              </div>
              <div className="border border-[#E4E4E7] rounded bg-[#FBFBFB] py-2 px-3">
                <div className="flex items-center gap-2 mb-2">
                  <CameraIcon />
                  <a
                    className="text-[#2D5BFF] text-sm font-bold cursor-pointer hover:underline"
                    href="#"
                  >
                    {item.camera}
                  </a>
                </div>
                <div className="flex gap-4 text-sm text-[#747474] font-bold">
                  <span>
                    <span className="text-[#181818]">Đi đến:</span>{' '}
                    {item.arrive}
                  </span>
                  <span>
                    <span className="text-[#181818]">Dừng lại:</span>{' '}
                    {item.stop}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PersonTimeline
