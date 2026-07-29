import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "../hooks/useTranslation";

export const Route = createFileRoute("/about")({
  component: About,
});

function About() {
  const { t } = useTranslation();

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">{t("about.title")}</h2>
      <div className="space-y-4">
        <p>{t("about.description")}</p>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="border p-4 rounded">
            <h3 className="font-bold">{t("about.web.title")}</h3>
            <p>{t("about.web.description")}</p>
          </div>

          <div className="border p-4 rounded">
            <h3 className="font-bold">{t("about.desktop.title")}</h3>
            <p>{t("about.desktop.description")}</p>
          </div>

          <div className="border p-4 rounded">
            <h3 className="font-bold">{t("about.mobile.title")}</h3>
            <p>{t("about.mobile.description")}</p>
          </div>
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded">
          <h3 className="font-bold text-blue-900 mb-2">
            {t("about.technologiesUsed")}
          </h3>
          <ul className="text-blue-800 space-y-1">
            <li>{t("about.tech.react")}</li>
            <li>{t("about.tech.router")}</li>
            <li>{t("about.tech.styling")}</li>
            <li>{t("about.tech.bundling")}</li>
            <li>{t("about.tech.desktop")}</li>
            <li>{t("about.tech.mobile")}</li>
            <li>{t("about.tech.i18n")}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
