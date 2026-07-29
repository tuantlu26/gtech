import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { GuideHeader, StepIndicator, GuideContent, GuideNavigation } from '../components/guide'
import type { Step } from '../components/guide/types'
import { useTranslation } from '../hooks/useTranslation'
import guide1 from '../assets/ImageGuide/guide1.png'
import guide2 from '../assets/ImageGuide/guide2.png'
import guide3 from '../assets/ImageGuide/guide3.png'
import guide4 from '../assets/ImageGuide/guide4.png'
import guide5 from '../assets/ImageGuide/guide5.png'

export const Route = createFileRoute('/guide')({
  component: GuidePage,
})

function GuidePage() {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState<number>(1)

  const steps: Step[] = useMemo(() => [
    {
      id: 1,
      title: t('guide.steps.step1.title'),
      description: t('guide.steps.step1.description'),
      image: guide1,
      details: t('guide.steps.step1.details', { returnObjects: true }) as unknown as string[]
    },
    {
      id: 2,
      title: t('guide.steps.step2.title'),
      description: t('guide.steps.step2.description'),
      image: guide2,
      details: t('guide.steps.step2.details', { returnObjects: true }) as unknown as string[]
    },
    {
      id: 3,
      title: t('guide.steps.step3.title'),
      description: t('guide.steps.step3.description'),
      image: guide3,
      details: t('guide.steps.step3.details', { returnObjects: true }) as unknown as string[]
    },
    {
      id: 4,
      title: t('guide.steps.step4.title'),
      description: t('guide.steps.step4.description'),
      image: guide4,
      details: t('guide.steps.step4.details', { returnObjects: true }) as unknown as string[]
    },
    {
      id: 5,
      title: t('guide.steps.step5.title'),
      description: t('guide.steps.step5.description'),
      image: guide5,
      details: t('guide.steps.step5.details', { returnObjects: true }) as unknown as string[]
    }
  ], [t])

  const currentStepData = steps.find(step => step.id === currentStep)

  const nextStep = (): void => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = (): void => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (stepId: number): void => {
    setCurrentStep(stepId)
  }

  if (!currentStepData) return null

  return (
    <div className="min-h-screen h-[910px] bg-gradient-to-br from-blue-400 to-blue-600 p-4">
      <div className="max-w-7xl mx-auto">
        <GuideHeader />

        <StepIndicator 
          steps={steps}
          currentStep={currentStep}
          onStepClick={goToStep}
        />

        <GuideContent 
          step={currentStepData}
          currentStep={currentStep}
        />

        <GuideNavigation 
          currentStep={currentStep}
          totalSteps={steps.length}
          onPrevStep={prevStep}
          onNextStep={nextStep}
        />
      </div>
    </div>
  )
} 