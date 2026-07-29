import React from 'react'
import type { Step } from './types'
import { useTranslation } from '../../hooks/useTranslation'

interface GuideContentProps {
  step: Step
  currentStep: number
}

export const GuideContent: React.FC<GuideContentProps> = ({step}) => {
  const { t } = useTranslation()

  return (
    <div className="bg-white p-6">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Image */}
        <div className="order-2 lg:order-1">
          <div className="bg-gray-50 rounded-xl p-4 shadow-inner">
            <img
              src={step.image}
              alt={step.title}
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="order-1 lg:order-2 space-y-6">
          <div>
            <h2 className="text-[#181818] text-left font-bold mb-3">
              {step.title}
            </h2>
            <p className="text-gray-600 text-left leading-relaxed">
              {step.description}
            </p>
          </div>

          <div>
            <h3 className="text-[#181818] text-left font-bold mb-3">
              {t('guide.details')}
            </h3>
            <ul className="space-y-2">
              {step.details.map((detail, index) => (
                <li key={index} className="flex items-start text-left">
                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-gray-700">{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
} 