import React from 'react'
import { CameraIcon, TraceIcon } from '@/components/ui/icons'

const fakeMarkers = [
  {
    left: '3%',
    top: '18%',
    camera: 'Camera #2 - Cổng 1',
    time: '14/04/2925 12:11:10',
    img: '/cong_ben_1.jpeg',
    live: false,
  },
  {
    left: '23%',
    top: '63%',
    camera: 'Camera #3 - Cổng 2',
    time: '14/04/2925 12:11:10',
    img: '/cong_ben_xe_2.jpg',
    live: false,
  },
  {
    left: '43%',
    top: '13%',
    camera: 'Camera #11 - Cổng 4',
    time: '14/04/2925 12:11:10',
    img: '/cong_ben_3.jpg',
    live: true,
  },
]

const fakeVideos = [
  { img: '/cong_ben_1.jpeg', camera: 'Camera #2 - Cổng 1', live: false },
  { img: '/cong_ben_xe_2.jpg', camera: 'Camera #3 - Cổng 2', live: true },
  { img: '/cong_ben_3.jpg', camera: 'Camera #11 - Cổng 4', live: true },
  { img: '', camera: 'Camera #2 - Cổng 1', live: false },
  { img: '', camera: 'Camera #2 - Cổng 2', live: false },
]

const PersonMap3D: React.FC = () => (
  <div className="flex flex-col w-full h-full">
    <div className="relative w-full h-2/3 bg-[#F8F8F8] rounded-xl">
      <img
        src="/map.png"
        alt="map"
        className="absolute inset-0 rounded-xl w-full h-full object-cover"
      />
      {/* Đường nối đỏ giữa các icon camera đỏ lớn */}
      <svg
        className="absolute w-full h-full pointer-events-none"
        style={{ zIndex: 2 }}
      >
        {/* Nối 3 điểm: (5%,45%) -> (45%,40%) -> (25%,90%) */}
        <line
          x1="6%"
          y1="46%"
          x2="25%"
          y2="90%"
          stroke="#FFC0C0"
          strokeWidth="3"
          strokeDasharray="8,4"
        />
        <line
          x1="25%"
          y1="90%"
          x2="45%"
          y2="40%"
          stroke="#FF3B3B"
          strokeWidth="3"
          strokeDasharray="8,4"
        />
      </svg>
      {/* Popup marker */}
      {fakeMarkers.map((marker, idx) => (
        <div
          key={idx}
          className="absolute"
          style={{ left: marker.left, top: marker.top, zIndex: 3 }}
        >
          <div className="bg-white relative rounded-lg shadow-xl p-3 flex gap-3 items-center min-w-[240px]">
            <img
              src={marker.img}
              alt="camera"
              className="w-16 h-16 rounded object-cover"
            />
            <div>
              <div className="text-[#FF7F37] text-sm font-bold mb-1">
                {marker.time}
              </div>
              <div className="flex items-center gap-1 text-[#181818] text-sm font-bold">
                <CameraIcon />
                {marker.camera}
              </div>
            </div>
            <div className="absolute -bottom-2 left-2">
              <TraceIcon />
            </div>
          </div>
        </div>
      ))}
      {/* Icon camera đỏ lớn ở các điểm nối (giả lập) */}
      <div className="absolute left-[5%] top-[45%] -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="bg-[#FFC0C0] rounded-full w-8 h-8 p-2 text-white flex items-center justify-center shadow-lg">
          1
        </div>
      </div>

      <div className="absolute left-[25%] top-[90%] -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="bg-[#FFC0C0] rounded-full w-8 h-8 p-2 text-white flex items-center justify-center shadow-lg">
          2
        </div>
      </div>

      <div className="absolute left-[45%] top-[40%] -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="bg-[#FF3030] rounded-full w-8 h-8 p-2 text-white flex items-center justify-center shadow-lg">
          3
        </div>
      </div>
    </div>
    {/* Danh sách video */}
    <div className="mt-4">
      <div className="font-bold text-base mb-2">Danh sách video (20)</div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {fakeVideos.map((v, idx) => (
          <div
            key={idx}
            className="relative min-w-[180px] max-w-[180px] rounded overflow-hidden border border-[#E4E4E7] bg-white"
          >
            <img
              src={v.img || '/camera-loi.jpg'}
              alt="video"
              className="w-full h-36 object-cover"
            />
            {v.live && (
              <span className="absolute top-2 right-2 bg-[#FF3B3B] text-white text-xs font-bold px-2 py-0.5 rounded">
                Live
              </span>
            )}
            <div className="absolute bottom-0 left-0 right-0 px-3 py-2 text-sm font-bold text-white truncate">
              {v.camera}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

export default PersonMap3D
