import React from 'react'
import { useTranslation } from '../../hooks/useTranslation'

interface TipBoxProps {
  currentStep: number
}

export const TipBox: React.FC<TipBoxProps> = ({ currentStep }) => {
  const { t } = useTranslation()

  const getTipContent = () => {
    switch (currentStep) {
      case 1:
        return t('guide.tips.step1')
      case 2:
        return t('guide.tips.step2')
      case 3:
        return t('guide.tips.step3')
      case 4:
        return t('guide.tips.step4')
      case 5:
        return t('guide.tips.step5')
      default:
        return ""
    }
  }

  return (
    <div className="bg-blue-50 rounded-lg p-4">
      <h4 className="font-semibold text-blue-800 mb-2">{t('guide.tips.title')}</h4>
      <p className="text-blue-700 text-sm">
        {getTipContent()}
      </p>
    </div>
  )
} 