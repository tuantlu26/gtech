import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "@/shared/hooks/useTranslation";

export const Route = createFileRoute("/contact")({
  component: Contact,
});

function Contact() {
  const { t } = useTranslation();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">{t("header.contact")}</h1>
      {/* TODO: Add content for Contact page */}
    </div>
  );
}
