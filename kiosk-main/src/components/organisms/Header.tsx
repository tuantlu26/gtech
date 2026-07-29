import React from "react";
import { useLocation } from "@tanstack/react-router";
import { Navigation } from "../molecules/Navigation";
import { useTranslation } from "../../hooks/useTranslation";

interface HeaderProps {
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ className = "" }) => {
  const location = useLocation();

  // Get current date in Vietnamese format
  const { t, currentLanguage } = useTranslation();

  // Get current date with i18n support
  const getCurrentDate = () => {
    const now = new Date();
    const dayKeys = [
      "dateTime.days.sunday",
      "dateTime.days.monday",
      "dateTime.days.tuesday",
      "dateTime.days.wednesday",
      "dateTime.days.thursday",
      "dateTime.days.friday",
      "dateTime.days.saturday",
    ];

    const dayKey = dayKeys[now.getDay()];
    const day = t(dayKey);
    const date = now.getDate().toString().padStart(2, "0");
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const year = now.getFullYear();

    if (currentLanguage === "vi") {
      return `${day}, ${date}/${month}/${year}`;
    } else {
      return now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    }
  };

  // Check if current route is order-detail
  const shouldHideNavigation = location.pathname === "/order-detail";

  return (
    <header
      className={`bg-gradient-to-r h-[90px] from-blue-500 to-blue-600 text-white shadow-lg w-full rounded-b-lg fixed top-0 left-0 right-0 z-50 ${className}`}
    >
      <div className="flex items-center justify-between h-full px-5 relative">
        <div className="text-white font-bold text-md">{getCurrentDate()}</div>
        <div className="flex-1 flex justify-center">
          {!shouldHideNavigation && <Navigation />}
        </div>
        {/* Language switcher removed - now only on welcome page */}
      </div>
    </header>
  );
};
