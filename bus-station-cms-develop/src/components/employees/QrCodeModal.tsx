import React from 'react'
import { Button } from '@/components/ui/button'

interface QrCodeModalProps {
  open: boolean
  onClose: () => void
  qrCode: string
  cardNo?: string
}

const QrCodeModal: React.FC<QrCodeModalProps> = ({
  open,
  onClose,
  qrCode,
  cardNo,
}) => {
  const handleDownloadQR = () => {
    const a = document.createElement('a')
    fetch(qrCode)
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        a.href = url
        a.download = `qr_link_${cardNo || 'card'}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 min-w-[320px] shadow-lg relative">
        <h3 className="font-semibold mb-4 text-center">QR Code</h3>
        <div className="flex flex-col items-center gap-2">
          <img src={qrCode} alt="QR Code" className="w-40 h-40" />
          {cardNo && <div className="text-sm text-gray-500">{cardNo}</div>}
        </div>
        <div className="flex justify-center gap-3 mt-6">
          <Button onClick={handleDownloadQR} variant="default">
            Download
          </Button>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  )
}

export default React.memo(QrCodeModal)
