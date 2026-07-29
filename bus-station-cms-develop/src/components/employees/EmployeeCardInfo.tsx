import React, { useState } from 'react'
import QrCodeModal from './QrCodeModal'
import type { CardItem } from '@/mock-store/employee'
import { Button } from '@/components/ui/button'

interface EmployeeCardInfoProps {
  card: CardItem | undefined
}

const EmployeeCardInfo: React.FC<EmployeeCardInfoProps> = ({ card }) => {
  const [showQr, setShowQr] = useState(false)

  if (!card) return null

  const handleDownloadQR = () => {
    const a = document.createElement('a')
    fetch(card.qrCode)
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        a.href = url
        a.download = `qr_link_${card.cardNo || 'card'}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      })
  }
  return (
    <div className="border rounded-lg p-4 max-w-md bg-white shadow">
      <div className="flex items-center gap-4">
        <img
          src={card.qrCode}
          alt="QR Code"
          className="w-20 h-20 rounded border"
        />
        <div className="flex-1">
          <div className="font-semibold">Số thẻ: {card.cardNo}</div>
          {/* <div className="text-sm text-gray-600">Loại thẻ: {card.cardType}</div> */}
        </div>
        <div className="flex flex-col gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowQr(true)}>
            Xem QR
          </Button>
          <Button onClick={handleDownloadQR} size="sm" variant="default">
            Download
          </Button>
        </div>
      </div>
      <QrCodeModal
        open={showQr}
        onClose={() => setShowQr(false)}
        qrCode={card.qrCode}
        cardNo={card.cardNo}
      />
    </div>
  )
}

export default EmployeeCardInfo
