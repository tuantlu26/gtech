import React from 'react'

const ViolationImagesTab: React.FC = () => {
  return (
    <div className="grid grid-cols-4 gap-2 mb-2">
      <div className="col-span-2 row-span-2 bg-gray-300 flex items-center justify-center text-xs">
        Hình ảnh trích xuất lúc vi phạm
      </div>
      <div className="col-span-2 flex flex-col gap-2">
        <div className="bg-gray-300 h-24 flex items-center justify-center text-xs">
          Hình ảnh 1: trước khi vi phạm
        </div>
        <div className="bg-gray-300 h-24 flex items-center justify-center text-xs">
          Hình ảnh 2: phát hiện vi phạm
        </div>
        <div className="bg-gray-300 h-24 flex items-center justify-center text-xs">
          Hình ảnh 3: sau khi vi phạm
        </div>
      </div>
      <div className="col-span-1 bg-gray-300 h-24 flex items-center justify-center text-xs">
        Hình ảnh rõ cá nhân vi phạm
      </div>
      <div className="col-span-1 bg-gray-300 h-24 flex items-center justify-center text-xs">
        Bản đồ vị trí vi phạm
      </div>
    </div>
  )
}

export default ViolationImagesTab
