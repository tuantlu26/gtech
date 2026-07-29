import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "@/shared/hooks/useTranslation";

export const Route = createFileRoute("/schedule")({
  component: Schedule,
});

function Schedule() {
  const { t } = useTranslation();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">{t("header.schedule")}</h1>
      {/* TODO: Add content for Schedule page */}
    </div>
  );
}
