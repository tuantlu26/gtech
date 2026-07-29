import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "../hooks/useTranslation";

interface ElectronWindow extends Window {
  electronAPI?: {
    platform: string;
  };
}

export const Route = createFileRoute("/settings")({
  component: Settings,
});

function Settings() {
  const { t } = useTranslation();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoSync, setAutoSync] = useState(false);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">{t("settings.title")}</h2>

      <div className="space-y-6 max-w-md">
        <div>
          <h3 className="font-semibold mb-3">
            {t("settings.appearance.title")}
          </h3>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
              className="rounded"
            />
            <span>{t("settings.appearance.darkMode")}</span>
          </label>
        </div>

        <div>
          <h3 className="font-semibold mb-3">
            {t("settings.notifications.title")}
          </h3>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="rounded"
            />
            <span>{t("settings.notifications.enable")}</span>
          </label>
        </div>

        <div>
          <h3 className="font-semibold mb-3">{t("settings.data.title")}</h3>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => setAutoSync(e.target.checked)}
              className="rounded"
            />
            <span>{t("settings.data.autoSync")}</span>
          </label>
        </div>

        <div className="pt-4">
          <h3 className="font-semibold mb-3">
            {t("settings.platformInfo.title")}
          </h3>
          <div className="text-sm space-y-1 text-gray-600">
            <p>
              {t("settings.platformInfo.platform")}:{" "}
              {typeof window !== "undefined" &&
              (window as ElectronWindow).electronAPI
                ? t("settings.platformInfo.electron")
                : t("settings.platformInfo.web")}
            </p>
            <p>
              {t("settings.platformInfo.userAgent")}:{" "}
              {navigator.userAgent.slice(0, 50)}...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
