import { useState } from 'react'
import { Clock, CameraIcon } from 'lucide-react'

// Mock data kết quả tìm kiếm
const MOCK_RESULTS = [
  {
    id: 1,
    image: '/cong_ben_1.jpeg',
    title: 'Phát hiện đám đông',
    time: '15/06/2025 11:24:11',
    camera: 'Camera #12 - Thang bộ',
  },
  {
    id: 2,
    image: '/cong_ben_3.jpg',
    title: 'Phát hiện đám đông',
    time: '15/06/2025 11:24:11',
    camera: 'Camera #22 - Thang bộ 1',
  },
  {
    id: 3,
    image: '/cong_ben_xe_2.jpg',
    title: 'Phát hiện đám đông',
    time: '15/06/2025 11:24:11',
    camera: 'Camera #5 - Thang bộ 2',
  },
  {
    id: 4,
    image: '/cong_ben_1.jpeg',
    title: 'Phát hiện đám đông',
    time: '15/06/2025 11:24:11',
    camera: 'Camera #11 - Thang bộ 2',
  },
]

export default function SearchResultList() {
  const [selectedId, setSelectedId] = useState<number | null>(3)
  return (
    <div className="w-3/8 bg-white rounded-lg border p-0 flex flex-col h-[calc(100vh-150px)]">
      <div className="bg-[#F6F6F6] rounded-t-lg px-4 py-3 font-bold text-sm text-[ #181818]">
        Kết quả tìm kiếm
      </div>
      <div className="flex flex-col gap-2 p-4">
        {MOCK_RESULTS.map((item) => (
          <div
            key={item.id}
            className={
              'flex gap-3 rounded-lg border items-center cursor-pointer transition ' +
              (selectedId === item.id
                ? 'bg-[#F4F8FF] border-[#2D5BFF] shadow-sm'
                : 'bg-white border-transparent hover:bg-[#F6F6F6]')
            }
            style={{ minHeight: 80 }}
            onClick={() => setSelectedId(item.id)}
          >
            <img
              src={item.image}
              alt="result"
              className="w-20 h-20 object-cover rounded-l-lg"
              loading="lazy"
            />
            <div className="flex flex-col flex-1 py-2 pr-2">
              <span className="font-bold text-[#2D5BFF] text-sm leading-5 mb-1">
                {item.title}
              </span>
              <div className="flex items-center text-xs text-[#5C5C5C] gap-1 mb-1">
                <Clock className="w-4 h-4 mr-1" />
                {item.time}
              </div>
              <div className="flex items-center text-xs text-[#5C5C5C] gap-1">
                <CameraIcon className="w-4 h-4 mr-1" />
                {item.camera}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
