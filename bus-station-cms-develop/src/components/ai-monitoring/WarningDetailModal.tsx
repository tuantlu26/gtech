import { X } from 'lucide-react'
import React from 'react'
import { toast } from 'sonner'
import {
  AddBlackListIcon,
  AddWhiteListIcon,
  FaceDetailIcon,
  FightDetailIcon,
  FireDetailIcon,
  ForgotDetailIcon,
  GunDetailIcon,
  IntrusionDetailIcon,
  PlayWarningIcon,
  RedirectionIcon,
  SlipDetailIcon,
  UsersDetailIcon,
} from '@/components/ui/icons'
import PeopleFaceTraceModal from '@/components/white-black-list/PeopleFaceTraceModal'
import { CustomModal } from '@/components/ui/custom-modal'

export const convertIcon = (type: string) => {
  switch (type) {
    case 'fire-icon':
      return <FireDetailIcon />
    case 'users-icon':
      return <UsersDetailIcon />
    case 'gun-icon':
      return <GunDetailIcon />
    case 'face-icon':
      return <FaceDetailIcon />
    case 'fight-icon':
      return <FightDetailIcon />
    case 'intrusion-icon':
      return <IntrusionDetailIcon />
    case 'forgot-icon':
      return <ForgotDetailIcon />
    case 'slip-icon':
      return <SlipDetailIcon />
  }
}

export default function WarningDetailModal({
  open,
  onClose,
  warning,
  onFullCamera,
}: {
  open: boolean
  onClose: () => void
  warning: any
  onFullCamera?: (cameraId: number) => void
}) {
  const [traceOpen, setTraceOpen] = React.useState(false) // State mở modal truy vết

  return (
    <>
      <CustomModal
        isOpen={open}
        onClose={onClose}
        className="w-[550px] max-w-full h-[700px] rounded-2xl pb-4 shadow-lg"
        contentClassName="p-0"
        title={null}
      >
        <div className="flex items-center justify-between px-10 pt-8 pb-6">
          <p className="text-xl font-bold text-[#181818]">Chi tiết phát hiện</p>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-6 h-6 text-[#747474]" />
          </button>
        </div>
        {/* Ảnh + box overlay */}
        <div className="relative px-10 w-full h-[260px] rounded-sm flex items-center justify-center">
          <img
            src={warning?.image}
            alt={warning?.title}
            className="w-full h-full object-cover rounded"
          />
        </div>
        {/* Thông tin cảnh báo */}
        <div className="px-10 pt-6 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#5C5C5C] font-bold">
              THÔNG TIN CẢNH BÁO
            </span>
            <span className="text-sm text-[#000] font-bold">#1089</span>
          </div>
          <div className="rounded border border-[#EDEDED] shadow">
            <div className="flex gap-3 items-center p-3">
              {convertIcon(warning?.typeIcon)}
              <div className="flex justify-between items-center w-full">
                <div className="">
                  <p className="font-bold text-[18px] text-[#181818]">
                    {warning?.title}
                  </p>
                  <div className="text-xs text-[#5C5C5C] font-bold">
                    {warning?.desc}
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-3 p-3 border-t">
              <div className="flex gap-2">
                <div className="text-sm w-1/4 font-bold text-[#747474]">
                  Thời gian
                </div>
                <div className="text-sm w-3/4 font-bold text-[#181818]">
                  {warning?.time}
                </div>
              </div>
              <div className="flex gap-2">
                <div className="text-sm w-1/4 font-bold text-[#747474]">
                  Camera
                </div>
                <div className="text-sm w-3/4 font-bold text-[#181818] flex items-center justify-between gap-1">
                  {warning?.camera}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 2 nút dưới */}
        {warning?.type !== 'Người' ? (
          <div className="flex items-center justify-center gap-20 px-8 py-6 bg-white rounded-b-2xl">
            <button
              onClick={() => onFullCamera?.(warning?.cameraId)}
              className="flex flex-col items-center gap-2 hover:bg-[#F5F7FB] transition-colors rounded-lg px-2 py-1"
            >
              <PlayWarningIcon />
              <span className="text-xs text-[#181818] font-bold">
                Xem trực tiếp
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4 px-8 py-6 bg-white rounded-b-2xl h-[100px] items-stretch">
            <button
              onClick={() => onFullCamera?.(warning?.cameraId)}
              className="flex flex-col items-center justify-start w-full h-full gap-2 hover:bg-[#F5F7FB] transition-colors rounded-lg px-2 py-1 cursor-pointer"
            >
              <PlayWarningIcon />
              <span className="text-xs text-[#181818] font-bold">
                Xem trực tiếp
              </span>
            </button>

            <button
              type="button"
              className="flex flex-col items-center justify-start w-full h-full gap-2 hover:bg-[#F5F7FB] transition-colors rounded-lg px-2 py-1 cursor-pointer"
              onClick={() => setTraceOpen(true)}
            >
              <RedirectionIcon />
              <span className="text-xs text-[#181818] font-bold">Truy vết</span>
            </button>
            <button
              onClick={() =>
                toast.success('Thêm vào danh sách ưu tiên thành công')
              }
              className="flex flex-col items-center justify-start w-full h-full gap-2 hover:bg-[#F5F7FB] transition-colors rounded-lg px-2 py-1 cursor-pointer"
            >
              <AddWhiteListIcon />
              <span className="text-xs text-[#181818] font-bold">
                Thêm vào DS ưu tiên
              </span>
            </button>
            <button
              className="flex flex-col items-center justify-start w-full h-full gap-2 hover:bg-[#F5F7FB] transition-colors rounded-lg px-2 py-1 cursor-pointer"
              onClick={() => toast.success('Thêm vào danh sách đen thành công')}
            >
              <AddBlackListIcon />
              <span className="text-xs text-[#181818] font-bold">
                Thêm vào DS đen
              </span>
            </button>
          </div>
        )}
      </CustomModal>
      {/* Modal truy vết */}
      <PeopleFaceTraceModal
        isOpen={traceOpen}
        onClose={() => setTraceOpen(false)}
      />
    </>
  )
}
