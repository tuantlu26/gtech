import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "@/shared/hooks/useTranslation";

export const Route = createFileRoute("/about-me")({
  component: AboutMe,
});

function AboutMe() {
  const { t } = useTranslation();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">{t("header.promotions")}</h1>
      {/* TODO: Add content for About Me page */}
    </div>
  );
}
