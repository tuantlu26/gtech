import {
  ClockIcon,
  FaceIcon,
  FightIcon,
  FireIcon,
  ForgotIcon,
  GunIcon,
  IntrusionIcon,
  SlipIcon,
  UsersIcon,
} from '@/components/ui/icons'

// Mock data cảnh báo/phát hiện AI
export const warnings = [
  {
    id: 1,
    camera: 'Cam #1 - Cổng 1',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#FF7F37',
    title: 'Đông người',
    desc: 'Đông quá số người',
    icon: 'warning-icon',
    typeIcon: 'users-icon',
    time: '00:15:32 01/01/2025',
    image: '/dong-ng.png',
    cameraId: 1,
  },
  {
    id: 2,
    camera: 'Cam #2 - Cổng 2',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#EA00FF',
    title: 'Xâm nhập trái phép',
    desc: 'Phát hiện xâm nhập trái phép',
    typeIcon: 'intrusion-icon',
    icon: 'warning-icon',
    time: '00:15:32 01/01/2025',
    image: '/xam-nhap.png',
    cameraId: 2,
  },
  {
    id: 3,
    camera: 'Cam #3 - Cổng 3',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#FFC107',
    title: 'Vũ khí',
    typeIcon: 'gun-icon',
    desc: 'Người cầm vũ khí',
    icon: 'warning-icon',
    time: '00:15:32 01/01/2025',
    image: '/vu-khi.png',
    cameraId: 3,
  },
  {
    id: 4,
    camera: 'Cam #4 - Cổng 4',
    type: 'Nhận diện khuôn mặt',
    typeColor: 'bg-[#2D5BFF]',
    color: '#0D6EFD',
    name: 'Ngô Lan Hương',
    title: 'Nhận diện người',
    typeIcon: 'face-icon',
    desc: 'Nhận diện người',
    icon: 'face-icon',
    time: '00:15:32 01/01/2025',
    image: '/nguoi.png',
    cameraId: 4,
  },
  {
    id: 5,
    camera: 'Cam #5 - Cổng 5',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#DC3545',
    title: 'Đám cháy',
    desc: 'Đám cháy',
    typeIcon: 'fire-icon',
    icon: 'warning-icon',
    time: '00:15:32 01/01/2025',
    image: '/bao-chay.png',
    cameraId: 5,
  },

  {
    id: 6,
    camera: 'Cam #41 - Cổng 3',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#0DCAF0',
    title: 'Đánh nhau',
    desc: 'Người đánh nhau',
    typeIcon: 'fight-icon',
    icon: 'warning-icon',
    time: '00:15:32 01/01/2025',
    image: '/danh-nhau.png',
    cameraId: 5,
  },

  {
    id: 7,
    camera: 'Cam #5 - Cổng 5',
    type: 'Mối nguy hiểm',
    typeColor: 'bg-[#FF7F37]',
    color: '#DC3545',
    title: 'Đám cháy',
    desc: 'Đám cháy',
    typeIcon: 'fire-icon',
    icon: 'warning-icon',
    time: '00:15:32 01/01/2025',
    image: '/bao-chay.png',
    cameraId: 5,
  },
]

// Hàm trả về icon component phù hợp theo typeIcon (giúp code gọn, dễ mở rộng)
export function checkTypeIcon(typeIcon: string) {
  switch (typeIcon) {
    case 'fire-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <FireIcon />
        </span>
      )
    case 'users-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <UsersIcon />
        </span>
      )
    case 'gun-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <GunIcon />
        </span>
      )
    case 'fight-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <FightIcon />
        </span>
      )
    case 'intrusion-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <IntrusionIcon />
        </span>
      )
    case 'face-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <FaceIcon />
        </span>
      )
    case 'forgot-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <ForgotIcon />
        </span>
      )
    case 'slip-icon':
      return (
        <span style={{ display: 'inline-flex', width: 16, height: 16 }}>
          <SlipIcon />
        </span>
      )
    default:
      return null
  }
}

// UI danh sách cảnh báo/phát hiện AI giống Figma/ảnh
export default function Waring({
  onClickWarning,
}: {
  onClickWarning?: (warning: any) => void
}) {
  return (
    <div className="p-3 border-b border-x h-fit rounded-b-lg bg-[#F5F7FB] space-y-3">
      {warnings.map((w) => (
        <div
          key={w.id}
          className="flex items-center rounded bg-white gap-3 cursor-pointer hover:bg-[#F4F6FB]"
          onClick={() => onClickWarning?.(w)}
        >
          {/* Cột trái: icon + camera + loại */}
          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center gap-4 p-2">
              <div className="flex-1 min-w-0 space-y-1">
                <div className="font-bold flex items-center gap-1 text-xs mb-4 text-[#181818]">
                  <p
                    className={
                      w.type === 'An ninh'
                        ? 'w-2 h-2 rounded-full bg-green-400'
                        : 'w-2 h-2 rounded-full bg-red-400'
                    }
                  ></p>
                  {w.camera}
                </div>
                {w.typeIcon === 'face-icon' && (
                  <p className="text-xs font-bold text-[#181818]">{w.name}</p>
                )}
                <div className="flex items-center gap-1 text-xs pb-1 border-b font-normal text-[#5C5C5C]">
                  <ClockIcon />
                  <span>{w.time}</span>
                </div>
                <div
                  className="flex items-center w-fit justify-start gap-1 px-2 py-0.5 rounded text-[10px] font-medium"
                  style={{
                    color: w.color,
                    border: `1px solid ${w.color}`,
                    backgroundColor:
                      w.color.startsWith('#') && w.color.length === 7
                        ? `rgba(${parseInt(w.color.slice(1, 3), 16)},${parseInt(w.color.slice(3, 5), 16)},${parseInt(w.color.slice(5, 7), 16)},0.1)`
                        : w.color.startsWith('rgb')
                          ? w.color.replace(
                              /(rgb[a]?)\(([^)]+)\)/,
                              (t, v) =>
                                `${t}(${v.split(',').slice(0, 3).join(',')},0.1)`,
                            ) // convert rgb/rgba to rgba with 0.1
                          : w.color + '1A', // fallback for named color, add 10% alpha
                  }}
                >
                  {/* Icon loại event */}
                  <div className="flex items-center justify-center">
                    {checkTypeIcon(w.typeIcon)}
                  </div>
                  <p className="truncate">{w.title}</p>
                </div>
              </div>
              {/* Ảnh phải */}
              <div className="w-[74px] h-[74px] rounded overflow-hidden flex-shrink-0">
                <img
                  src={w.image}
                  alt={w.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// Logic: Duyệt qua mảng warnings, render từng card với layout, màu sắc, icon, ảnh đúng Figma/ảnh mẫu. Sử dụng Icon component để đồng bộ icon SVG. Card có 2 phần: trái (thông tin, icon, loại) và phải (ảnh).
