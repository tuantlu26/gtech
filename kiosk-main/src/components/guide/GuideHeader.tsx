import React from "react";
import { useTranslation } from "../../hooks/useTranslation";

export const GuideHeader: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-t-xl p-6 mt-5">
      <h1 className="text-[32px] font-extrabold text-[#2D5BFF] mb-4 text-center">
        {t("guide.title")}
      </h1>
      <p className="text-[#181818] text-base font-normal text-center">
        {t("guide.subtitle")}
      </p>
    </div>
  );
};
