import React from "react";
import { Button } from "../atoms/Button";
import { useTranslation } from "../../hooks/useTranslation";

interface GuideNavigationProps {
  currentStep: number;
  totalSteps: number;
  onPrevStep: () => void;
  onNextStep: () => void;
}

export const GuideNavigation: React.FC<GuideNavigationProps> = ({
  currentStep,
  totalSteps,
  onPrevStep,
  onNextStep,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-b-xl p-6 flex justify-between items-center">
      <Button
        variant="secondary"
        onClick={onPrevStep}
        disabled={currentStep === 1}
        className="px-6 py-2"
      >
        {t("guide.navigation.prevStep")}
      </Button>

      <span className="text-gray-600 font-medium">
        {currentStep} / {totalSteps}
      </span>

      <Button
        variant="primary"
        onClick={onNextStep}
        disabled={currentStep === totalSteps}
        className="px-6 py-2"
      >
        {t("guide.navigation.nextStep")}
      </Button>
    </div>
  );
};
