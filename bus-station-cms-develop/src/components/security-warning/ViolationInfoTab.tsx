import React from 'react'
import InfoPanel from './InfoPanel'

const FAKE_DETAIL = {
  video: 'https://www.w3schools.com/html/mov_bbb.mp4',
}

const ViolationInfoTab: React.FC = () => {
  return (
    <div className="flex gap-4 justify-between">
      <div className="relative w-full aspect-video bg-gray-200 rounded overflow-hidden mb-4">
        {/* Video demo */}
        <video
          controls
          poster="https://dummyimage.com/800x450/cccccc/000000&text=Frame+Preview"
          className="w-full h-full object-cover"
        >
          <source src={FAKE_DETAIL.video} type="video/mp4" />
          Trình duyệt của bạn không hỗ trợ video.
        </video>
      </div>
      <InfoPanel />
    </div>
  )
}

export default ViolationInfoTab
