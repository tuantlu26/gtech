import React from 'react'
import EmployeeCardInfo from './EmployeeCardInfo'

export interface CardTypeOption {
  value: 'Normal Card' | 'VIP Card'
  label: string
  cardNo: string
  qrCode: string
}

interface CardTypeGalleryProps {
  options: Array<CardTypeOption>
  value: 'Normal Card' | 'VIP Card'
  onChange: (value: 'Normal Card' | 'VIP Card') => void
}

const CardTypeGallery: React.FC<CardTypeGalleryProps> = ({
  options,
  value,
  onChange,
}) => {
  return (
    <>
      <div className="flex gap-4 flex-wrap">
        {options.map((option) => (
          <div
            key={option.value}
            className={`p-0 bg-transparent shadow-none cursor-pointer w-fit transition-all duration-150 ${
              value === option.value ? 'ring-2 ring-blue-300' : ''
            }`}
            onClick={() => onChange(option.value)}
          >
            <EmployeeCardInfo
              card={{
                cardNo: option.cardNo,
                // cardType: option.label as 'Normal Card' | 'VIP Card',
                qrCode: option.qrCode,
                id: option.value,
              }}
            />
          </div>
        ))}
      </div>
    </>
  )
}

export default React.memo(CardTypeGallery)
