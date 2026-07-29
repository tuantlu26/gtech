import React from 'react'
import ReactDOM from 'react-dom'
import { X, AlertTriangle, ChevronRight } from 'lucide-react'

// Demo data
const notifications = Array.from({ length: 10 }).map((_, i) => ({
  id: i + 1,
  image: '/anh-vi-pham.png',
  license: 'KIA - 51H-686.68',
  type: 'Danh sách đen',
  time: '16:40 PM',
  area: 'Cổng phụ A',
  ago: '3 phút trước',
}))

interface NotificationPopupProps {
  onClose: () => void
}

const NotificationPopup: React.FC<NotificationPopupProps> = ({ onClose }) => {
  const popup = (
    <>
      {/* Overlay mờ, click để tắt popup */}
      <div className="fixed inset-0 z-[9998] bg-black/10" onClick={onClose} />
      <div className="fixed top-10 right-10 z-[9999] w-[350px] max-h-[90vh] bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <span className="font-bold text-lg">
            Thông báo <span className="font-normal">(20)</span>
          </span>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* Danh sách thông báo */}
        <div className="flex-1 overflow-y-auto divide-y">
          {notifications.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 px-4 py-3 items-center hover:bg-gray-50 cursor-pointer group"
            >
              {/* Ảnh xe */}
              <img
                src={item.image}
                alt="car"
                className="w-16 h-16 rounded-lg object-cover border"
              />
              {/* Thông tin */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">
                  Xe: <span className="font-bold">{item.license}</span>
                </div>
                <div className="text-xs">
                  Loại:{' '}
                  <span className="font-bold text-black">{item.type}</span>
                </div>
                <div className="text-xs">
                  Thời gian:{' '}
                  <span className="font-bold text-black">{item.time}</span>
                </div>
                <div className="text-xs truncate">
                  Khu vực:{' '}
                  <span className="font-bold text-black">{item.area}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">{item.ago}</div>
              </div>
              {/* Icon cảnh báo */}
              <AlertTriangle className="w-5 h-5 text-[#FF3B30] flex-shrink-0" />
              {/* Nút xem chi tiết */}
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
  return ReactDOM.createPortal(popup, document.body)
}

export default NotificationPopup
