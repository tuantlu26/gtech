import React from "react";
import { useRouterState, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "../../hooks/useTranslation";
import { CheckIcon } from "../icons";

interface NavigationProps {
  className?: string;
}

type TabKey =
  | "schedule"
  | "ticket-info"
  | "payment"
  | "information"
  | "guide"
  | "settings"
  | "about";

interface TabItem {
  key: TabKey;
  label: string;
  route: string;
  order: number; // Add order to determine step sequence
}

export const Navigation: React.FC<NavigationProps> = ({ className = "" }) => {
  const routerState = useRouterState();
  const navigate = useNavigate();
  const currentPath = routerState.location.pathname;
  const currentSearch = routerState.location.search;

  const { t } = useTranslation();

  const tabs: TabItem[] = [
    {
      key: "schedule",
      label: t("navigation.schedule"),
      route: "/booking",
      order: 1,
    },
    {
      key: "information",
      label: t("navigation.information"),
      route: "/information",
      order: 2,
    },
    {
      key: "payment",
      label: t("navigation.payment"),
      route: "/payment",
      order: 3,
    },
  ];

  // Determine active tab based on current route
  const getActiveTab = (): TabKey => {
    // Check for exact match first
    const exactMatch = tabs.find((tab) => tab.route === currentPath);
    if (exactMatch) return exactMatch.key;

    // Check for partial matches (for dynamic routes)
    if (currentPath.startsWith("/payment")) return "payment";
    if (currentPath.startsWith("/information")) return "information";
    if (currentPath === "/" || currentPath.startsWith("/booking"))
      return "schedule";

    return "schedule"; // Default fallback
  };

  const activeTab = getActiveTab();
  const currentTabOrder = tabs.find((tab) => tab.key === activeTab)?.order || 1;

  // Determine if a tab is completed (current step is further ahead)
  const isCompleted = (tabOrder: number): boolean => {
    return tabOrder < currentTabOrder;
  };

  // Determine if a tab is clickable (current or previous steps)
  const isClickable = (tabOrder: number): boolean => {
    return tabOrder <= currentTabOrder;
  };

  // Handle navigation with preserved search parameters
  const handleTabClick = (tab: TabItem) => {
    if (isClickable(tab.order)) {
      // Preserve search parameters when navigating back
      const searchParams = currentSearch as Record<
        string,
        string | number | boolean
      >;

      if (tab.key === "schedule") {
        // When going back to booking, preserve trip selection parameters
        navigate({
          to: tab.route,
          search: {
            from: searchParams.from,
            to: searchParams.to,
            date: searchParams.date,
            time: searchParams.time,
            // Remove trip-specific parameters when going back to search
          },
        });
      } else if (tab.key === "information") {
        // When going to information, go back to previous screen
        window.history.back();
      } else if (tab.key === "payment") {
        // When going to payment, preserve all search parameters
        navigate({
          to: tab.route,
          search: searchParams,
        });
      } else {
        // Default navigation for other tabs
        navigate({ to: tab.route });
      }
    }
  };

  return (
    <nav className={`flex items-center gap-2 pr-10  ${className}`}>
      {tabs.map((tab, index) => (
        <React.Fragment key={tab.key}>
          <div
            onClick={() => handleTabClick(tab)}
            className={`px-4 py-2 text-[18px] font-bold rounded-3xl transition-colors appearance-none flex items-center gap-2 ${
              activeTab === tab.key
                ? "bg-white text-blue-600 shadow-md cursor-pointer"
                : isCompleted(tab.order)
                  ? "bg-[#96ADFF] text-white border-white border cursor-pointer"
                  : isClickable(tab.order)
                    ? "border text-[#96ADFF] border-[#96ADFF] cursor-pointer"
                    : "border text-[#96ADFF] border-[#96ADFF] cursor-not-allowed"
            }`}
          >
            {isCompleted(tab.order) && <CheckIcon />}
            {tab.label}
          </div>
          {index < tabs.length - 1 && (
            <div className="w-14 h-px bg-white/60"></div>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
