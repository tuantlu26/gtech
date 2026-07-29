import React from 'react'
import type { Step } from './types'
import { useTranslation } from '../../hooks/useTranslation'

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  onStepClick: (stepId: number) => void
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick
}) => {
  const { t } = useTranslation()
  return (
    <div className="bg-white px-6 py-4 border-t border-gray-100">
      <div className="flex justify-center items-center max-w-md mx-auto">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => onStepClick(step.id)}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors appearance-none border-0 ${currentStep === step.id
                  ? 'bg-blue-500 text-white'
                  : currentStep > step.id
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              type="button"
              aria-label={t('guide.navigation.goToStep', { step: step.id })}
            >
              {currentStep > step.id ? '✓' : step.id}
            </button>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-1 mx-2 rounded ${currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                  }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}