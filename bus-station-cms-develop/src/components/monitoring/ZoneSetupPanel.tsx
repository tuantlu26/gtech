import React from 'react'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'

interface ZoneSetupPanelProps {
  camera: { name: string }
}

// Panel thiết lập vùng giám sát, tách riêng để tái sử dụng
const ZoneSetupPanel: React.FC<ZoneSetupPanelProps> = ({ camera }) => {
  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="font-semibold text-base mb-2">Cài đặt</div>
      <p className="text-sm font-extrabold">{camera.name}</p>
      <div className="flex items-center gap-2 mb-2">
        <Switch className="ml-auto" checked disabled />
        <span className="text-sm ml-2">Kích hoạt</span>
      </div>
      <div className="font-semibold text-sm mt-2 mb-1">Loại cảnh báo</div>
      <div className="flex flex-col gap-1 mb-2">
        <div className="flex items-center gap-2">
          <Checkbox id="an-ninh" />{' '}
          <label htmlFor="an-ninh" className="text-sm">
            An ninh
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="doi-tuong" />{' '}
          <label htmlFor="doi-tuong" className="text-sm">
            Đối tượng giám sát
          </label>
        </div>
      </div>
      <div className="font-semibold text-sm mt-2 mb-1">Nhận diện vi phạm</div>
      <div className="flex flex-col gap-1 mb-2">
        <div className="flex items-center gap-2">
          <Checkbox id="doi-tuong" />{' '}
          <label htmlFor="doi-tuong" className="text-sm">
            Tụ tập đông người
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="doi-tuong" />{' '}
          <label htmlFor="doi-tuong" className="text-sm">
            Cầm hung khí
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="doi-tuong" />{' '}
          <label htmlFor="doi-tuong" className="text-sm">
            Xâm phạm khu vực cấm
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="doi-tuong" />{' '}
          <label htmlFor="doi-tuong" className="text-sm">
            Cháy nổ
          </label>
        </div>
      </div>
      <div className="font-semibold text-sm mt-2 mb-1">Đối tượng</div>
      <div className="flex flex-col gap-1 mb-2">
        <div className="flex items-center gap-2">
          <Checkbox id="bien-kiem-soat" />{' '}
          <label htmlFor="bien-kiem-soat" className="text-sm">
            Biển kiểm soát
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="khuon-mat" />{' '}
          <label htmlFor="khuon-mat" className="text-sm">
            Khuôn mặt
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="nguoi-la" />{' '}
          <label htmlFor="nguoi-la" className="text-sm">
            Người lạ
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="ds-den" />{' '}
          <label htmlFor="ds-den" className="text-sm">
            Danh sách đen
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="ds-trang" />{' '}
          <label htmlFor="ds-trang" className="text-sm">
            Danh sách trắng
          </label>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2 mb-2">
        <span className="text-base">🔔</span>
        <span className="text-sm">Cảnh báo</span>
        <Switch className="ml-auto" checked disabled />
        <span className="text-sm ml-2">Kích hoạt</span>
      </div>
      <div className="flex gap-2 mt-4">
        <Button variant="outline" className="flex-1">
          Huỷ
        </Button>
        <Button className="flex-1">Lưu</Button>
      </div>
    </div>
  )
}

export default ZoneSetupPanel
