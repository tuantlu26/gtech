import { useState } from 'react'
import ImageDetailInfo from './ImageDetailInfo'

const TABS = [
  { key: 'camera', label: 'Xem camera' },
  { key: 'face', label: 'Dữ liệu khuôn mặt' },
]

const MOCK = {
  cameraImg: '/cong_ben_1.jpeg',
  faceImg: '/cong_ben_3.jpg',
  cameraName: '#12 - Thang bộ 1',
  cameraPosition: '--',
  warning: 'Phát hiện xâm nhập vùng cấm',
  time: '12/01/2025 11:22:12',
}

export default function ImageDetailCard() {
  const [tab, setTab] = useState('camera')
  return (
    <div className="w-3/8 h-[calc(100vh-150px)] bg-white rounded-lg border flex flex-col overflow-hidden">
      <div className="bg-[#F6F6F6] rounded-t-lg px-4 py-3 font-bold text-sm text-[#181818]">
        Chi tiết hình ảnh
      </div>
      {/* Ảnh + Tabs */}
      <div className="flex flex-col gap-0">
        <div className="w-full aspect-video p-2 flex items-center justify-center">
          <img
            src={tab === 'camera' ? MOCK.cameraImg : MOCK.faceImg}
            alt="detail"
            className="object-cover w-full h-full"
            style={{ maxHeight: 180 }}
          />
        </div>
        <div className="flex border-b border-[#E5E5E5]">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={
                'flex-1 py-2 text-sm font-semibold text-center bg-white' +
                (tab === t.key
                  ? 'text-[#181818] border-b-2 border-[#2D5BFF] '
                  : 'text-[#7C7B7B]')
              }
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {/* Info dưới */}
      {tab === 'camera' ? (
        <ImageDetailInfo info={MOCK} />
      ) : (
        <p>Đang phát triển...</p>
      )}
    </div>
  )
}
